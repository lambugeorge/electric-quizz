"use client";

import { getComponent } from "@nordicgrid/catalog";
import {
  applyPreset,
  assessAction,
  defaultLabInput,
  measure,
  simulate,
  type LabInput,
  type LabSnapshot,
  type ProbeReading,
} from "@nordicgrid/sim-engine";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { clearanceIssues, nextFreeModule, overlaps, starterCabinet, type PlacedPart } from "@/lib/placement";
import { emptyProgress, loadProgress, saveProgress, type ProgressState } from "@/lib/progress";
import { shiftMissions } from "@/lib/shift";

interface LabContextValue {
  input: LabInput;
  patchInput: (patch: Partial<LabInput>) => void;
  snapshot: LabSnapshot;
  placed: PlacedPart[];
  notice: string | null;
  pressStart: (held: boolean) => void;
  pressStop: () => void;
  addPart: (specId: string, colorCode?: string) => void;
  removePart: (uid: string) => void;
  nudgePart: (uid: string, direction: -1 | 1) => void;
  recolorPart: (uid: string, colorCode: string) => void;
  selectedUid: string | null;
  select: (uid: string | null) => void;
  exploded: boolean;
  setExploded: (value: boolean) => void;
  xray: boolean;
  setXray: (value: boolean) => void;
  doorOpen: boolean;
  requestDoor: (open: boolean) => void;
  red: string;
  black: string;
  setRed: (id: string) => void;
  setBlack: (id: string) => void;
  meterMode: "voltage" | "continuity";
  setMeterMode: (mode: "voltage" | "continuity") => void;
  reading: ProbeReading;
  usePreset: (id: string) => void;
  confirmAbsence: () => void;
  progress: ProgressState;
  recordAnswer: (skill: string, questionId: string, correct: boolean) => void;
  markGuided: (stepId: string) => void;
  resetQuiz: () => void;
  startScenario: (missionId: string) => void;
  completeMission: (missionId: string, skill: string) => void;
  issues: string[];
}

const LabContext = createContext<LabContextValue | null>(null);

export function LabProvider({ children }: { children: ReactNode }) {
  const [input, setInput] = useState<LabInput>(defaultLabInput);
  const [placed, setPlaced] = useState<PlacedPart[]>(starterCabinet);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [exploded, setExploded] = useState(false);
  const [xray, setXray] = useState(false);
  const [doorOpen, setDoorOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [red, setRed] = useState("PLC_DI1");
  const [black, setBlack] = useState("GND");
  const [meterMode, setMeterMode] = useState<"voltage" | "continuity">("voltage");
  const [progress, setProgress] = useState<ProgressState>(emptyProgress);
  const [progressReady, setProgressReady] = useState(false);

  useEffect(() => {
    setProgress(loadProgress());
    setProgressReady(true);
  }, []);

  useEffect(() => {
    if (progressReady) saveProgress(progress);
  }, [progress, progressReady]);

  const snapshot = useMemo(() => simulate(input), [input]);
  const reading = useMemo(() => measure(input, snapshot, red, black, meterMode), [input, snapshot, red, black, meterMode]);
  const issues = useMemo(() => clearanceIssues(placed), [placed]);

  const patchInput = (patch: Partial<LabInput>) => {
    setInput((current) => {
      const next = { ...current, ...patch };
      if (patch.isolated === false) next.voltageVerifiedAbsent = false;
      return next;
    });
  };

  const pressStart = (held: boolean) => {
    setInput((current) => {
      const trial = simulate({ ...current, startHeld: held, stopPressed: false });
      return { ...current, startHeld: held, stopPressed: false, sealLatched: trial.hold };
    });
  };

  const pressStop = () => {
    setInput((current) => ({ ...current, startHeld: false, stopPressed: true, sealLatched: false }));
  };

  const addPart = (specId: string, colorCode?: string) => {
    const spec = getComponent(specId);
    if (!spec) return;
    if (spec.mount === "reference") {
      setNotice("Șina TS35 este deja montată în scenă.");
      return;
    }
    if (spec.mount === "door" && placed.some((part) => part.specId === specId)) {
      setNotice("Acest senzor este deja pe ușă.");
      return;
    }
    if (spec.mount !== "din") {
      const uid = crypto.randomUUID();
      setPlaced((current) => [...current, { uid, specId, moduleIndex: 0, colorCode }]);
      setSelectedUid(uid);
      setNotice(null);
      return;
    }
    const moduleIndex = nextFreeModule(placed, spec);
    if (moduleIndex === null) {
      setNotice("Nu mai este loc pe șină.");
      return;
    }
    const uid = crypto.randomUUID();
    setPlaced((current) => [...current, { uid, specId, moduleIndex }]);
    setSelectedUid(uid);
    setNotice(null);
  };

  const removePart = (uid: string) => {
    setPlaced((current) => current.filter((part) => part.uid !== uid));
    setSelectedUid((current) => (current === uid ? null : current));
  };

  const recolorPart = (uid: string, colorCode: string) => {
    setPlaced((current) => current.map((part) => (part.uid === uid ? { ...part, colorCode } : part)));
  };

  const nudgePart = (uid: string, direction: -1 | 1) => {
    setPlaced((current) => {
      const part = current.find((item) => item.uid === uid);
      const spec = part ? getComponent(part.specId) : undefined;
      if (!part || !spec || spec.mount !== "din") return current;
      const moduleIndex = part.moduleIndex + direction;
      if (overlaps(current, spec, moduleIndex, uid)) {
        setNotice("Poziția este ocupată sau iese de pe șină.");
        return current;
      }
      setNotice(null);
      return current.map((item) => (item.uid === uid ? { ...item, moduleIndex } : item));
    });
  };

  const requestDoor = (open: boolean) => {
    if (!open) {
      setDoorOpen(false);
      return;
    }
    const decision = assessAction("open_door", input);
    setNotice(decision.messageRo);
    if (decision.allowed) setDoorOpen(true);
  };

  const confirmAbsence = () => {
    const proven = input.isolated && !snapshot.acLive && snapshot.bus24 < 1 && reading.domain === "ac" && reading.volts === 0;
    if (!proven) {
      setNotice("Separă energia, apoi măsoară o pereche de forță și citește 0 V înainte să confirmi.");
      return;
    }
    setInput((current) => ({ ...current, voltageVerifiedAbsent: true }));
    setNotice("Absența tensiunii este notată în simulator. Pe teren, proba se repetă la fața locului.");
  };

  const startScenario = useCallback((missionId: string) => {
    const mission = shiftMissions.find((item) => item.id === missionId);
    if (!mission) return;
    setNotice(null);
    if (mission.goal === "absence") {
      setInput({ ...defaultLabInput, isolated: false, voltageVerifiedAbsent: false, procedureMode: "strict", faults: [] });
      setRed("L1");
      setBlack("L2");
      setMeterMode("voltage");
      return;
    }
    if (mission.goal === "hold") {
      setInput({ ...defaultLabInput, isolated: false, faults: [], sealLatched: false, startHeld: false, stopPressed: false });
      return;
    }
    if (mission.goal === "stop") {
      setInput({ ...defaultLabInput, isolated: false, faults: [], sealLatched: true, startHeld: false, stopPressed: false });
      return;
    }
    if (mission.preset) {
      setInput(applyPreset({ ...defaultLabInput, isolated: false, procedureMode: "free" }, mission.preset));
      setRed("PLC_DI1");
      setBlack("GND");
      setMeterMode("voltage");
    }
  }, []);

  const completeMission = useCallback((missionId: string, skill: string) => {
    setProgress((current) => {
      if (current.missions.includes(missionId)) return current;
      const previous = current.skills[skill] ?? { correct: 0, wrong: 0 };
      return {
        ...current,
        missions: [...current.missions, missionId],
        skills: { ...current.skills, [skill]: { correct: previous.correct + 1, wrong: previous.wrong } },
      };
    });
  }, []);

  const markGuided = (stepId: string) => {
    setProgress((current) => (current.guided.includes(stepId) ? current : { ...current, guided: [...current.guided, stepId] }));
  };

  const recordAnswer = (skill: string, questionId: string, correct: boolean) => {
    setProgress((current) => {
      const previous = current.skills[skill] ?? { correct: 0, wrong: 0 };
      return {
        ...current,
        answered: current.answered.includes(questionId) ? current.answered : [...current.answered, questionId],
        skills: {
          ...current.skills,
          [skill]: {
            correct: previous.correct + (correct ? 1 : 0),
            wrong: previous.wrong + (correct ? 0 : 1),
          },
        },
      };
    });
  };

  const value: LabContextValue = {
    input,
    patchInput,
    snapshot,
    placed,
    notice,
    pressStart,
    pressStop,
    addPart,
    removePart,
    nudgePart,
    recolorPart,
    selectedUid,
    select: setSelectedUid,
    exploded,
    setExploded,
    xray,
    setXray,
    doorOpen,
    requestDoor,
    red,
    black,
    setRed,
    setBlack,
    meterMode,
    setMeterMode,
    reading,
    usePreset: (id: string) => setInput((current) => applyPreset(current, id)),
    confirmAbsence,
    progress,
    recordAnswer,
    markGuided,
    resetQuiz: () => setProgress((current) => ({ ...current, answered: [] })),
    startScenario,
    completeMission,
    issues,
  };

  return <LabContext.Provider value={value}>{children}</LabContext.Provider>;
}

export function useLab(): LabContextValue {
  const value = useContext(LabContext);
  if (!value) throw new Error("useLab trebuie folosit în LabProvider");
  return value;
}
