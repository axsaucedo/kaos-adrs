// The 44 outline scenes assigned to the five visual families. This is the
// durable map phases 3 and 4 build against; ../01-outline.md is the source
// of the slide ids. Change here, not ad hoc in scenes.

export const SCENE_FAMILIES = {
  // Cold open
  '0.1': 'ledger',   // Record Acceleration - the innovation-graph cold open
  '0.2': 'prose',    // Title
  '0.3': 'prose',    // Who's telling you this
  'D1': 'prose',     // Act divider

  // Act 1 - Three situations
  '1.1': 'ledger',   // Throughput exploded - the lattice marquee
  '1.2': 'ledger',   // Who's writing it - share-of-code series
  '1.3': 'prose',    // The platform's own words - a quote beat
  '1.4': 'artifact', // And it doesn't run on your laptop - the machinery
  '1.5': 'web',      // The half that hasn't arrived - agents talking
  '1.6': 'web',      // Agents running the whole lifecycle - the chain
  '1.7': 'artifact', // Every guardrail, bespoke - custom parts
  'D2': 'prose',

  // Act 2 - The new failure modes
  '2.1': 'fracture', // The other line - the incident curve
  '2.2': 'fracture', // April 23
  '2.3': 'web',      // Connected everything, part 1
  '2.4': 'web',      // Connected everything, part 2
  '2.5': 'fracture', // The swarm
  '2.6': 'prose',    // The quote
  '2.7': 'ledger',   // The pattern - the taxonomy table as evidence
  'D3': 'prose',

  // Act 3 - The broken contracts
  '3.0': 'web',      // The map
  '3.1': 'artifact', // Traces: the span as a machined object
  '3.2': 'fracture', // What broke the span
  '3.3': 'artifact', // Code mode - nine spans collapsing into one
  '3.4': 'prose',    // Whitespace #1
  '3.5': 'ledger',   // Evals x telemetry - correctness distributions
  '3.6': 'prose',    // Whitespace #2
  '3.7': 'ledger',   // Memory: stored state as a ledger of records
  '3.8': 'fracture', // Poisoning is temporally decoupled
  '3.9': 'web',      // Identity: caller vs principal
  '3.10': 'web',     // Delegation chains
  '3.11': 'ledger',  // Cost - the spend ramp
  '3.12': 'prose',   // The refrain
  'D4': 'prose',

  // Act 4 - Outage or improvement
  '4.1': 'fracture', // Outage or improvement? - the ambiguous step
  '4.2': 'web',      // The bottom of the funnel
  'D5': 'prose',

  // Act 5 - Forward look + handoff
  '5.1': 'artifact', // SRE solved this shape before - the controller
  '5.2': 'artifact', // The diagram - the photographed hero
  '5.3': 'ledger',   // The ladder and its mirror - levels as data
  '5.4': 'prose',    // Who gets paged? - three absences
  '5.5': 'prose',    // The handoff
  '5.6': 'prose',    // Close
  '5.7': 'prose',    // Leave-behind
};

const counts = {};
for (const f of Object.values(SCENE_FAMILIES)) counts[f] = (counts[f] || 0) + 1;
export const FAMILY_COUNTS = counts; // ledger 8, artifact 6, web 8, fracture 6, prose 16
