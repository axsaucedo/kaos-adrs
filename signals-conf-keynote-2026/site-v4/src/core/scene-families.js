// The 44 outline-v3 scenes assigned to the five visual families. This is
// the durable map phases 3 and 4 build against; ../01-outline.md is the
// source of the slide ids (v3 numbering: title 0.1, lattice chart 1.3,
// incident chart 1.4, act 2 six slides). Change here, not ad hoc in scenes.

export const SCENE_FAMILIES = {
  // Cold open
  '0.1': 'prose',    // Title
  '0.2': 'prose',    // Who's telling you this
  'D1': 'prose',     // Act divider

  // Act 1 - Where we are
  '1.1': 'ledger',   // The race to the top - share-of-code rows
  '1.2': 'ledger',   // Not just code - data-agent adoption stats
  '1.3': 'ledger',   // The fastest acceleration - the lattice marquee
  '1.4': 'fracture', // PRs up. Incidents up. - the incident mirror
  '1.5': 'artifact', // Work left the laptop - the machinery
  '1.6': 'web',      // One shared memory - agents around one store
  '1.7': 'web',      // The automated world - beyond our industry
  '1.8': 'web',      // Agents running the whole lifecycle
  '1.9': 'artifact', // What it took to run that safely - custom parts
  'D2': 'prose',

  // Act 2 - The new failure modes
  '2.1': 'fracture', // April 23
  '2.2': 'web',      // The workplace we just wired up, part 1
  '2.3': 'web',      // The workplace we just wired up, part 2 - citadel
  '2.4': 'fracture', // The swarm
  '2.5': 'prose',    // The quote
  '2.6': 'ledger',   // The pattern - failures as absence in the field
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

  // Act 4 - MLOps already told us
  '4.1': 'fracture', // Outage or improvement? - the ambiguous step
  '4.2': 'web',      // The bottom of the funnel
  'D5': 'prose',

  // Act 5 - The way forward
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
export const FAMILY_COUNTS = counts;
