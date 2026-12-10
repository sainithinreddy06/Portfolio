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

// Even ticks process a node; odd ticks transfer to the next node.
export function nextWorkflowTick(tick: number, count: number) {
  return (tick + 1) % Math.max(1, count * 2 - 1);
}
