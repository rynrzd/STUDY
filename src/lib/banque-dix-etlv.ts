import { lotEditorial } from "./banque-lots-editoriaux.ts";
export const DIX_ETLV = lotEditorial({"matiere":"ETLV","voie":"technologique","type":"methode","source":"https://eduscol.education.gouv.fr/5868/ressources-en-enseignement-technologique-en-langue-vivante-etlv-au-cycle-terminal-de-la-voie-technologique","sourceTitre":"Éduscol · ETLV"}, [
  [
    "etlv-1-describe-system",
    "premiere",
    "Describe a technical system: inputs, outputs and functions",
    [
      "describe technical system",
      "inputs outputs",
      "function English"
    ],
    [
      "Name a system's function",
      "Describe its inputs and outputs",
      "Explain a simple operating sequence"
    ],
    [
      [
        "Present the function",
        "A technical system performs a function to meet a need. In English, use structures such as The device is designed to... or Its main function is to... followed by a verb.",
        "For an automatic lamp, The device is designed to provide light when needed describes the function without assuming a particular sensing technology."
      ],
      [
        "Explain the operation",
        "A clear technical explanation distinguishes what enters the system, what is processed and what leaves it. Sequencing words such as first, then and finally organise the description.",
        "The sensor measures light levels. The controller processes the reading. Finally, the lamp switches on when the specified conditions are met."
      ]
    ],
    [
      [
        "Input",
        "information or energy entering a system"
      ],
      [
        "Output",
        "result or signal leaving a system"
      ],
      [
        "Controller",
        "device processing information and producing commands"
      ]
    ],
    [
      [
        "Translate « Le système est conçu pour mesurer la température » into technical English.",
        "Use is designed to followed by a verb.",
        "The system is designed to measure temperature. The sentence describes its main purpose without unnecessary detail."
      ],
      [
        "Describe the input and output of a temperature sensor in two English sentences.",
        "Identify the physical quantity and the resulting signal.",
        "The input is the temperature of the surrounding environment. The output is a signal that represents the measured temperature."
      ],
      [
        "Explain an automatic fan's operation using first, then and finally, without claiming details not provided.",
        "Use a simple sequence based on the stated sensing and control functions.",
        "Example: First, the sensor measures temperature. Then, the controller compares the reading with a setpoint. Finally, the fan operates according to the control rule."
      ]
    ]
  ],
  [
    "etlv-1-flowcharts",
    "premiere",
    "Explain a flowchart in English: conditions and repeated actions",
    [
      "explain a flowchart",
      "if then else",
      "technical sequence English"
    ],
    [
      "Describe a decision in a flowchart using a condition and its two possible branches",
      "Explain a repeated measurement",
      "Distinguish a condition from an action"
    ],
    [
      [
        "Describe the decision logic",
        "A flowchart shows actions and decisions in an ordered process. A decision may be described with if, while the two branches can be introduced with then and otherwise.",
        "If the temperature exceeds the threshold, the controller starts the fan. Otherwise, the fan remains off. The statement specifies a condition and the corresponding actions."
      ],
      [
        "Explain repetition and limits",
        "A process can repeat until a condition changes or while an operating condition remains true. When presenting the logic, state the condition clearly and avoid ambiguous expressions.",
        "While the system is enabled, it checks the sensor every second. If a reading is invalid, it follows a predefined fault-handling procedure."
      ]
    ],
    [
      [
        "Threshold",
        "limit used to make a decision"
      ],
      [
        "Otherwise",
        "in the other case"
      ],
      [
        "Loop",
        "repeated sequence of operations"
      ]
    ],
    [
      [
        "Translate « Si le capteur détecte une présence, la lampe s'allume ».",
        "Begin with If and describe the consequence.",
        "If the sensor detects a presence, the lamp switches on. The if clause introduces the condition."
      ],
      [
        "Explain a loop that measures temperature every five seconds while the device is enabled.",
        "Use while and an explicit time interval.",
        "While the device is enabled, the controller measures the temperature every five seconds. The loop ends when the enabling condition becomes false."
      ],
      [
        "Write an English description of a fault branch for a missing sensor reading.",
        "Distinguish invalid data from a valid measurement.",
        "If the sensor reading is unavailable, the controller reports a fault and follows the specified safe procedure. Otherwise, it processes the valid reading."
      ]
    ]
  ],
  [
    "etlv-t-presentation-project",
    "terminale",
    "Present an engineering project: requirements, evidence and conclusion",
    [
      "engineering project presentation",
      "design requirements",
      "test evidence"
    ],
    [
      "Present a requirement",
      "Connect a design choice to evidence",
      "State a limitation in a conclusion"
    ],
    [
      [
        "Introduce the project",
        "A project presentation should identify the user's need and the requirements before describing the selected solution. Useful expressions include The objective is to... and The system must...",
        "The objective is to provide portable lighting. The system must operate for at least eight hours under the specified conditions. These statements separate purpose and measurable requirement."
      ],
      [
        "Support a conclusion with evidence",
        "A technical conclusion should compare measured or simulated results with a stated requirement. Phrases such as The results indicate... and Under these conditions... help limit the claim.",
        "If a prototype operates for 7.5 hours against an eight-hour requirement, it does not yet meet that requirement. The presentation should state the shortfall and the next step."
      ]
    ],
    [
      [
        "Requirement",
        "condition a solution must satisfy"
      ],
      [
        "Evidence",
        "information supporting a conclusion"
      ],
      [
        "Shortfall",
        "difference below a required value"
      ]
    ],
    [
      [
        "Translate « Le prototype doit fonctionner au moins huit heures ».",
        "Use must and at least.",
        "The prototype must operate for at least eight hours. At least indicates a minimum duration."
      ],
      [
        "A test gives 7.5 hours and the requirement is 8 hours. Write a precise English conclusion.",
        "Compare the measured value with the required minimum.",
        "The prototype operated for 7.5 hours, which is 0.5 hours below the requirement. It does not yet meet the specified autonomy target."
      ],
      [
        "Write a three-sentence conclusion for a prototype meeting the mass requirement but failing its autonomy test.",
        "Include a success, a limitation and a next step.",
        "The prototype meets the mass requirement. However, it does not meet the minimum operating time. The next iteration should improve energy efficiency while preserving the mass target."
      ]
    ]
  ],
  [
    "etlv-t-environmental-claims",
    "terminale",
    "Discuss environmental impacts in English: evidence and trade-offs",
    [
      "environmental impact English",
      "life cycle",
      "trade-offs"
    ],
    [
      "Describe an environmental indicator",
      "Compare two options at equal service",
      "Qualify an environmental claim by stating its evidence, scope and limitations"
    ],
    [
      [
        "Use precise environmental language",
        "Environmental claims should identify the indicator, the comparison and the relevant conditions. Terms such as emissions, energy consumption and material use describe different aspects of impact.",
        "Option A uses less electricity during operation than option B under the stated test conditions. This does not establish that A has a lower impact over its entire life cycle."
      ],
      [
        "Discuss trade-offs and limitations",
        "A trade-off occurs when an improvement in one criterion is accompanied by a disadvantage in another. Technical English uses however, whereas and although to express these comparisons.",
        "Although the casing uses less material, its replacement frequency may be higher. A life-cycle comparison should examine production, use and replacement where relevant."
      ]
    ],
    [
      [
        "Life cycle",
        "stages of a product's existence"
      ],
      [
        "Trade-off",
        "compromise between competing criteria"
      ],
      [
        "Indicator",
        "measure used to assess a property"
      ]
    ],
    [
      [
        "Translate « Cette solution consomme moins d'énergie pendant l'utilisation ».",
        "Use less energy and during use.",
        "This solution consumes less energy during use. The statement limits the claim to the use phase."
      ],
      [
        "Option A lasts five years and B ten years. Explain in English why a single-unit comparison can be misleading.",
        "Compare the service delivered over the same period.",
        "The options provide different service lifetimes. Over ten years, option A may need to be replaced, so the comparison should account for the number of units required."
      ],
      [
        "Improve the claim This product is completely green using cautious technical language.",
        "Specify the indicator and avoid absolute claims.",
        "Example: The product uses less material than the previous design under the stated assumptions. Further life-cycle data are needed to assess its overall environmental impact."
      ]
    ]
  ],
  [
    "etlv-1-instructions-safety",
    "premiere",
    "Write technical instructions: sequence, warnings and verification",
    [
      "technical instructions English",
      "imperative technical English",
      "safety warning"
    ],
    [
      "Write clear imperatives",
      "Order operations safely",
      "Distinguish warning and instruction"
    ],
    [
      [
        "Give a clear instruction",
        "An instruction should state an observable action using precise words. The imperative form is common in English technical documents, and the object or condition should be explicit.",
        "Read the display and Record the measured voltage are clearer than Do it correctly. The instruction should name the operation without inventing steps absent from the procedure."
      ],
      [
        "Organise checks and warnings",
        "Sequencing expressions indicate the order of operations. A warning identifies a risk or prohibited action; a verification checks that a condition is satisfied before continuing.",
        "Before starting the test, check that the equipment is set up according to the teacher's instructions. If a fault is detected, stop and report it rather than improvising a repair."
      ]
    ],
    [
      [
        "Imperative",
        "verb form used for an instruction"
      ],
      [
        "Warning",
        "statement drawing attention to a risk"
      ],
      [
        "Verification",
        "check against a stated condition"
      ]
    ],
    [
      [
        "Translate « Note la valeur mesurée dans le tableau » as an English instruction.",
        "Use an imperative followed by an explicit object.",
        "Record the measured value in the table. The verb record identifies the required action."
      ],
      [
        "Improve the vague instruction Check everything before the test.",
        "Name the conditions to be verified without inventing a procedure.",
        "Check that the equipment matches the approved test setup and that the required measuring instruments are ready. Report any discrepancy before starting."
      ],
      [
        "Write a short English warning and response instruction for a test in which a fault is detected.",
        "Separate the risk condition from the required response.",
        "If a fault is detected, stop the test and inform the teacher. Do not restart the equipment until the fault has been assessed under the approved procedure."
      ]
    ]
  ]
]);
