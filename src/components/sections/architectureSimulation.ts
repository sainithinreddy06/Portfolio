import type { ArchitectureDiagramNode } from '../../content/types';

type StageDetail = { role: string; input: string; output: string };
const details: Record<string, Record<string, StageDetail>> = {
  "pravaah": {
    "Institution Portal": {
      "role": "The React interface collects institutional submissions and presents role-specific review workspaces. Backend APIs remain the source of truth for workflow decisions.",
      "input": "Application and evidence metadata",
      "output": "Authenticated workflow record"
    },
    "Policy Registry": {
      "role": "Associates an application with its pinned policy version. Migration simulation compares a proposed policy version before adoption.",
      "input": "Workflow record and policy definitions",
      "output": "Version-specific requirements"
    },
    "Proof Engine": {
      "role": "Evaluates configured requirements deterministically and produces explainable compliance results for human review.",
      "input": "Pinned requirements and evidence metadata",
      "output": "Compliance evaluation"
    },
    "Obligation Ledger": {
      "role": "Tracks obligations, undertakings and outstanding readiness conditions across workflow records.",
      "input": "Evaluation findings and obligation records",
      "output": "Tracked obligations and readiness state"
    },
    "Outbox & Audit": {
      "role": "Records durable outbox events for alert processing and maintains hash-chain audit verification at the application level.",
      "input": "Workflow events and record changes",
      "output": "In-app alerts and auditable records"
    }
  },
  "tapas": {
    "User Client": {
      "role": "Presents the Next.js and React interface for location-aware heat-safety exploration.",
      "input": "Location or place selection",
      "output": "Place request"
    },
    "Place Discovery": {
      "role": "Service adapters validate coordinates and provider responses. Weather snapshots retain source and timestamp information.",
      "input": "Place query or coordinates",
      "output": "Validated location and weather response"
    },
    "Thermal Modeling": {
      "role": "Represents D3 contour visualization of supported heat data. Scientific layers require validated source data; missing values remain unavailable.",
      "input": "Available weather or configured scientific data",
      "output": "Supported thermal visualization"
    },
    "MapLibre GIS": {
      "role": "Displays vector maps and supported heat layers. Nearby mapped services are distinct from verified authority relief resources.",
      "input": "Geospatial layers and mapped points",
      "output": "Interactive map"
    },
    "Health Advisories": {
      "role": "Presents reference heat-safety guidance and source-aware information, without inventing unavailable scientific fields.",
      "input": "Available heat information",
      "output": "Reference public-health guidance"
    }
  },
  "surestep": {
    "Client Application": {
      "role": "The React and TypeScript prototype presents the outdoor-navigation interface and contextual information.",
      "input": "User interaction",
      "output": "Client request or display state"
    },
    "Location & GPS": {
      "role": "The conceptual telemetry pipeline would collect location, elevation and heading samples; actual availability depends on device permissions.",
      "input": "Location samples",
      "output": "Geospatial telemetry"
    },
    "FastAPI & Node Service": {
      "role": "Conceptual service boundary for handling telemetry and lightweight ML evaluation. Not production-implemented.",
      "input": "Telemetry and terrain features",
      "output": "Prepared model input"
    },
    "Random Forest Model": {
      "role": "Represents the proposed terrain-risk estimator. It is not a validated safety prediction or a production guarantee.",
      "input": "Prepared terrain features",
      "output": "Conceptual model result"
    },
    "AI Ranger Copilot": {
      "role": "Represents contextual informational assistance in the proposed navigation system, not a verified safety authority.",
      "input": "Navigation context",
      "output": "Contextual information"
    },
    "Offline / Cloud Sync": {
      "role": "Planned storage and synchronization of local trail map data. Not implemented.",
      "input": "Trail data",
      "output": "Proposed cached or synchronized map layers"
    }
  },
  "traffiq": {
    "Frontend Client": {
      "role": "The React mapping prototype represents geospatial traffic information through vector maps and overlays.",
      "input": "Map interaction",
      "output": "Segment or map request"
    },
    "FastAPI Backend": {
      "role": "Represents asynchronous REST handlers for ingesting segment telemetry in the conceptual backend.",
      "input": "Segment coordinates and speed",
      "output": "Service response or prepared telemetry"
    },
    "Data Processing": {
      "role": "The intended processing pipeline standardizes segment samples into temporal windows and derives numerical features.",
      "input": "Segment telemetry",
      "output": "Windowed features"
    },
    "ML Models": {
      "role": "The conceptual scikit-learn classifier represents risk estimation from engineered features; it is not a validated production predictor.",
      "input": "Windowed road features",
      "output": "Conceptual risk estimate"
    },
    "MongoDB": {
      "role": "Represents the intended spatial telemetry document schema and record collection; production deployment is not verified.",
      "input": "Spatial telemetry records",
      "output": "Stored or retrieved segment records"
    },
    "Geospatial APIs": {
      "role": "Planned external map tile and routing integration.",
      "input": "Geospatial request",
      "output": "Proposed external map or routing data"
    }
  },
  "vidyavistaar": {
    "User Client": {
      "role": "The responsive React prototype provides the student-facing interface for learning queries and dashboards.",
      "input": "Student query",
      "output": "UI request"
    },
    "Component Layer": {
      "role": "Represents the reusable frontend components that organize interaction and presentation.",
      "input": "UI state and user query",
      "output": "Structured interaction"
    },
    "Services Layer": {
      "role": "Represents the Google GenAI SDK integration and preparation of instructional prompts; access depends on deployment configuration.",
      "input": "Study context and query",
      "output": "Model request"
    },
    "Gemini AI Engine": {
      "role": "The proposed AI service generates educational responses. Availability and quality depend on the configured model and service.",
      "input": "Model request",
      "output": "AI-generated educational response"
    },
    "Recharts Visualizer": {
      "role": "Maps student performance metrics to visualizations in the intended learning dashboard; these metrics are distinct from AI responses.",
      "input": "Student performance metrics",
      "output": "Learning analytics charts"
    }
  }
};

export function describeStage(projectId: string, node: ArchitectureDiagramNode): StageDetail {
  return details[projectId.toLowerCase()]?.[node.label] ?? {
    role: node.sublabel || node.label,
    input: 'Not specified in the documented workflow',
    output: 'Not specified in the documented workflow',
  };
}

export type ProcessVisual = 'read' | 'scan' | 'match' | 'compute' | 'map' | 'write' | 'route' | 'render' | 'generate' | 'sync' | 'review';
export type ProcessAction = { title: string; visual: ProcessVisual; input: string; output: string };
const sequences: Record<string, Record<string, ProcessAction[]>> = {
  "pravaah": {
    "Institution Portal": [
      {
        "title": "Reading application fields",
        "visual": "read",
        "input": "Application form",
        "output": "Captured fields"
      },
      {
        "title": "Collecting evidence metadata",
        "visual": "scan",
        "input": "Evidence records",
        "output": "Associated metadata"
      },
      {
        "title": "Preparing workflow record",
        "visual": "write",
        "input": "Application fields",
        "output": "Workflow record"
      }
    ],
    "Policy Registry": [
      {
        "title": "Reading policy definitions",
        "visual": "read",
        "input": "Policy versions",
        "output": "Available rules"
      },
      {
        "title": "Pinning the policy version",
        "visual": "match",
        "input": "Application and policy",
        "output": "Pinned version"
      },
      {
        "title": "Loading applicable requirements",
        "visual": "read",
        "input": "Pinned policy",
        "output": "Requirement set"
      }
    ],
    "Proof Engine": [
      {
        "title": "Reading evidence metadata",
        "visual": "scan",
        "input": "Evidence metadata",
        "output": "Evidence references"
      },
      {
        "title": "Evaluating configured requirements",
        "visual": "match",
        "input": "Evidence and rules",
        "output": "Rule evaluations"
      },
      {
        "title": "Preparing explainable findings",
        "visual": "review",
        "input": "Evaluation results",
        "output": "Compliance findings"
      }
    ],
    "Obligation Ledger": [
      {
        "title": "Reading evaluation findings",
        "visual": "read",
        "input": "Findings",
        "output": "Obligation context"
      },
      {
        "title": "Recording obligations",
        "visual": "write",
        "input": "Obligation records",
        "output": "Ledger entries"
      },
      {
        "title": "Assembling readiness state",
        "visual": "compute",
        "input": "Outstanding obligations",
        "output": "Readiness snapshot"
      }
    ],
    "Outbox & Audit": [
      {
        "title": "Writing workflow events",
        "visual": "write",
        "input": "Workflow changes",
        "output": "Outbox and audit records"
      },
      {
        "title": "Checking the audit chain",
        "visual": "match",
        "input": "Linked audit records",
        "output": "Integrity check"
      },
      {
        "title": "Processing notification events",
        "visual": "route",
        "input": "Outbox events",
        "output": "In-app alerts"
      }
    ]
  },
  "tapas": {
    "User Client": [
      {
        "title": "Reading selected place",
        "visual": "read",
        "input": "Place selection",
        "output": "Place request"
      },
      {
        "title": "Preparing location query",
        "visual": "route",
        "input": "Place query",
        "output": "Provider request"
      },
      {
        "title": "Presenting location context",
        "visual": "render",
        "input": "Place context",
        "output": "Client display"
      }
    ],
    "Place Discovery": [
      {
        "title": "Resolving place coordinates",
        "visual": "map",
        "input": "Place query",
        "output": "Coordinates"
      },
      {
        "title": "Requesting weather telemetry",
        "visual": "route",
        "input": "Coordinates",
        "output": "Provider response"
      },
      {
        "title": "Validating source and timestamp",
        "visual": "scan",
        "input": "Provider response",
        "output": "Validated snapshot"
      }
    ],
    "Thermal Modeling": [
      {
        "title": "Reading available heat inputs",
        "visual": "read",
        "input": "Supported heat data",
        "output": "Visualization inputs"
      },
      {
        "title": "Computing supported contours",
        "visual": "compute",
        "input": "Validated values",
        "output": "Contour geometry"
      },
      {
        "title": "Drawing available heat layers",
        "visual": "map",
        "input": "Contour geometry",
        "output": "Thermal layer"
      }
    ],
    "MapLibre GIS": [
      {
        "title": "Reading geospatial layers",
        "visual": "read",
        "input": "Map data",
        "output": "Available layers"
      },
      {
        "title": "Drawing vector map layers",
        "visual": "map",
        "input": "Map geometry",
        "output": "Map display"
      },
      {
        "title": "Displaying mapped services",
        "visual": "render",
        "input": "Mapped points",
        "output": "Location context"
      }
    ],
    "Health Advisories": [
      {
        "title": "Reading available heat information",
        "visual": "read",
        "input": "Heat information",
        "output": "Advisory context"
      },
      {
        "title": "Selecting reference guidance",
        "visual": "match",
        "input": "Available context",
        "output": "Reference guidance"
      },
      {
        "title": "Presenting source-aware guidance",
        "visual": "render",
        "input": "Reference information",
        "output": "Advisory display"
      }
    ]
  },
  "surestep": {
    "Client Application": [
      {
        "title": "Reading interface input",
        "visual": "read",
        "input": "User interaction",
        "output": "Client request"
      },
      {
        "title": "Preparing navigation context",
        "visual": "route",
        "input": "Client state",
        "output": "Navigation request"
      },
      {
        "title": "Displaying prototype interface",
        "visual": "render",
        "input": "Navigation context",
        "output": "Client display"
      }
    ],
    "Location & GPS": [
      {
        "title": "Reading conceptual GPS samples",
        "visual": "map",
        "input": "Location samples",
        "output": "Coordinates"
      },
      {
        "title": "Collecting heading and elevation",
        "visual": "read",
        "input": "Sensor samples",
        "output": "Telemetry fields"
      },
      {
        "title": "Organizing sample buffers",
        "visual": "write",
        "input": "Telemetry fields",
        "output": "Telemetry buffer"
      }
    ],
    "FastAPI & Node Service": [
      {
        "title": "Receiving conceptual telemetry",
        "visual": "route",
        "input": "Telemetry",
        "output": "Service input"
      },
      {
        "title": "Preparing terrain features",
        "visual": "compute",
        "input": "Terrain indicators",
        "output": "Feature values"
      },
      {
        "title": "Passing features to model",
        "visual": "route",
        "input": "Feature values",
        "output": "Model input"
      }
    ],
    "Random Forest Model": [
      {
        "title": "Reading terrain features",
        "visual": "read",
        "input": "Prepared features",
        "output": "Model input"
      },
      {
        "title": "Evaluating proposed tree branches",
        "visual": "compute",
        "input": "Feature values",
        "output": "Conceptual estimate"
      },
      {
        "title": "Representing model result",
        "visual": "review",
        "input": "Model estimate",
        "output": "Illustrative result"
      }
    ],
    "AI Ranger Copilot": [
      {
        "title": "Reading navigation context",
        "visual": "read",
        "input": "Navigation context",
        "output": "Contextual request"
      },
      {
        "title": "Preparing informational response",
        "visual": "generate",
        "input": "Contextual request",
        "output": "Proposed guidance"
      },
      {
        "title": "Presenting contextual information",
        "visual": "render",
        "input": "Proposed guidance",
        "output": "Information display"
      }
    ],
    "Offline / Cloud Sync": [
      {
        "title": "Organizing planned trail records",
        "visual": "write",
        "input": "Trail map data",
        "output": "Proposed cache"
      },
      {
        "title": "Preparing planned synchronization",
        "visual": "sync",
        "input": "Proposed cache",
        "output": "Sync request"
      },
      {
        "title": "Representing planned map storage",
        "visual": "write",
        "input": "Trail layers",
        "output": "Proposed stored layers"
      }
    ]
  },
  "traffiq": {
    "Frontend Client": [
      {
        "title": "Reading map interaction",
        "visual": "map",
        "input": "Map selection",
        "output": "Segment request"
      },
      {
        "title": "Preparing segment request",
        "visual": "route",
        "input": "Segment selection",
        "output": "Map request"
      },
      {
        "title": "Rendering prototype map view",
        "visual": "render",
        "input": "Map context",
        "output": "Client display"
      }
    ],
    "FastAPI Backend": [
      {
        "title": "Receiving segment telemetry",
        "visual": "route",
        "input": "Speed and coordinates",
        "output": "Service input"
      },
      {
        "title": "Reading segment fields",
        "visual": "scan",
        "input": "Telemetry fields",
        "output": "Parsed samples"
      },
      {
        "title": "Preparing telemetry response",
        "visual": "route",
        "input": "Parsed samples",
        "output": "Prepared telemetry"
      }
    ],
    "Data Processing": [
      {
        "title": "Reading segment samples",
        "visual": "read",
        "input": "Segment telemetry",
        "output": "Sample values"
      },
      {
        "title": "Grouping temporal windows",
        "visual": "write",
        "input": "Sample values",
        "output": "Time windows"
      },
      {
        "title": "Computing numerical features",
        "visual": "compute",
        "input": "Time windows",
        "output": "Windowed features"
      }
    ],
    "ML Models": [
      {
        "title": "Reading engineered features",
        "visual": "read",
        "input": "Road features",
        "output": "Model input"
      },
      {
        "title": "Evaluating conceptual classifier",
        "visual": "compute",
        "input": "Feature values",
        "output": "Conceptual estimate"
      },
      {
        "title": "Presenting proposed risk estimate",
        "visual": "review",
        "input": "Model result",
        "output": "Illustrative estimate"
      }
    ],
    "MongoDB": [
      {
        "title": "Organizing spatial records",
        "visual": "write",
        "input": "Telemetry documents",
        "output": "Document fields"
      },
      {
        "title": "Representing document storage",
        "visual": "write",
        "input": "Spatial records",
        "output": "Proposed stored records"
      },
      {
        "title": "Representing record retrieval",
        "visual": "read",
        "input": "Document collection",
        "output": "Retrieved record"
      }
    ],
    "Geospatial APIs": [
      {
        "title": "Preparing planned map request",
        "visual": "route",
        "input": "Geospatial query",
        "output": "Proposed API request"
      },
      {
        "title": "Representing planned tile retrieval",
        "visual": "map",
        "input": "Map request",
        "output": "Proposed tile data"
      },
      {
        "title": "Representing routing layer",
        "visual": "map",
        "input": "Proposed geometry",
        "output": "Proposed map layer"
      }
    ]
  },
  "vidyavistaar": {
    "User Client": [
      {
        "title": "Reading student query",
        "visual": "read",
        "input": "Student question",
        "output": "Query text"
      },
      {
        "title": "Capturing study context",
        "visual": "write",
        "input": "Study context",
        "output": "UI state"
      },
      {
        "title": "Preparing learning interaction",
        "visual": "route",
        "input": "UI state",
        "output": "Learning request"
      }
    ],
    "Component Layer": [
      {
        "title": "Reading UI state",
        "visual": "read",
        "input": "Query and UI state",
        "output": "Component input"
      },
      {
        "title": "Organizing interaction",
        "visual": "match",
        "input": "Component state",
        "output": "Structured input"
      },
      {
        "title": "Presenting reusable interface",
        "visual": "render",
        "input": "Component state",
        "output": "UI presentation"
      }
    ],
    "Services Layer": [
      {
        "title": "Reading query and study context",
        "visual": "read",
        "input": "Study context",
        "output": "Prompt inputs"
      },
      {
        "title": "Structuring instructional prompt",
        "visual": "generate",
        "input": "Prompt inputs",
        "output": "Model request"
      },
      {
        "title": "Passing request to AI service",
        "visual": "route",
        "input": "Model request",
        "output": "Proposed service call"
      }
    ],
    "Gemini AI Engine": [
      {
        "title": "Reading model request",
        "visual": "read",
        "input": "Instructional prompt",
        "output": "Model context"
      },
      {
        "title": "Representing response generation",
        "visual": "generate",
        "input": "Model context",
        "output": "Educational response"
      },
      {
        "title": "Preparing response for display",
        "visual": "render",
        "input": "Educational response",
        "output": "Response view"
      }
    ],
    "Recharts Visualizer": [
      {
        "title": "Reading student performance metrics",
        "visual": "read",
        "input": "Performance metrics",
        "output": "Chart values"
      },
      {
        "title": "Mapping metrics to chart data",
        "visual": "compute",
        "input": "Chart values",
        "output": "Chart series"
      },
      {
        "title": "Rendering learning analytics",
        "visual": "render",
        "input": "Chart series",
        "output": "Learning charts"
      }
    ]
  }
};

export function describeProcess(projectId: string, node: ArchitectureDiagramNode): ProcessAction[] {
  return sequences[projectId.toLowerCase()]?.[node.label] ?? [
    { title: 'Reviewing documented stage', visual: 'review', input: 'Not specified', output: 'Not specified' },
    { title: node.sublabel || node.label, visual: 'review', input: 'Not specified', output: 'Not specified' },
    { title: 'Showing documented status', visual: 'review', input: 'Not specified', output: node.status },
  ];
}

// Three illustrated operations followed by one transfer; the last stage has no transfer.
export function workflowMoment(tick: number, count: number) {
  const index = Math.min(Math.floor(tick / 4), Math.max(0, count - 1));
  const substep = tick % 4;
  return { index, actionIndex: Math.min(substep, 2), transferring: substep === 3 && index < count - 1 };
}
export function nextWorkflowTick(tick: number, count: number) {
  return (tick + 1) % Math.max(1, count * 4 - 1);
}
