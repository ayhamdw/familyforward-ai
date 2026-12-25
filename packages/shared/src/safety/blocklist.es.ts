import type { BlocklistFile } from "./types";

// Spanish equivalents, written to catch the same ideas. Matching ignores accents.
export const blocklistEs: BlocklistFile = {
  lang: "es",
  terms: [
    "TDAH", "déficit de atención", "autismo", "autista", "espectro", "dislexia", "disléxico", "disléxica",
    "discalculia", "disgrafía", "discapacidad de aprendizaje", "trastorno del aprendizaje",
    "retraso del desarrollo", "retraso en el desarrollo", "retraso del lenguaje", "retraso en el habla",
    "retraso en el lenguaje", "trastorno del lenguaje", "apraxia", "procesamiento sensorial", "oposicionista",
    "negativista desafiante", "trastorno de ansiedad", "depresión", "deprimido", "deprimida",
    "discapacidad intelectual", "deterioro cognitivo", "superdotado", "superdotada", "diagnóstico",
    "diagnosticar", "diagnosticado", "diagnosticada", "trastorno", "síndrome", "déficit", "retrasado",
    "retrasada", "atrasado", "atrasada", "atrasado para su edad", "por detrás de otros niños", "en riesgo de",
    "síntoma", "síntomas", "condición", "tamizaje", "cribado", "evaluación", "evaluación para",
    "señal de alerta", "señales de alerta", "señal de alarma", "bandera roja", "anormal", "no es normal",
    // Contract rule 2.
    "hito del desarrollo", "hitos del desarrollo", "en riesgo", "nivel de grado", "va bien encaminado",
    "aprendiz lento", "por debajo del promedio", "por encima del promedio",
  ],
  uppercaseOnly: ["TDA", "TOC"],
  // Accents are already removed when these are matched.
  patterns: [
    {
      id: "behind_others",
      source: "(?:atrasad[oa]s?|por detras|detras|rezagad[oa]s?) (?:de|a|respecto a) (?:(?:los|las) )?(?:otr[oa]s|demas)(?: (?:ninos|ninas))?",
      describes: "decir que un niño va detrás de otros",
    },
    {
      id: "children_this_age",
      source: "(?:ninos|ninas) (?:de (?:su|esta|esa|la misma) edad|a (?:su|esta|esa) edad)",
      describes: "lo que hacen los niños de su edad",
    },
    {
      id: "compared_with_others",
      source: "(?:comparad[oa] con|que) (?:(?:los|las) )?(?:otr[oa]s|demas) (?:ninos|ninas)",
      describes: "comparaciones con otros niños",
    },
    {
      id: "should_by_now",
      source: "ya deberian?|deberian?[^.!?]{0,60}?(?:a (?:su|esta|esa) edad|a estas alturas|para entonces)|(?:a (?:su|esta|esa) edad|a estas alturas)[^.!?]{0,40}?deberian?",
      describes: "lo que un niño ya debería hacer",
    },
  ],
};
