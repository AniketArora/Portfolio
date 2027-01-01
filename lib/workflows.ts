export const workflows = {
  "financial-forecasting": [
    ["Time series", "A historical series provides the starting point for the forecast."],
    ["Prophet", "The model projects a baseline for the planning period."],
    ["Scenarios", "Compare a changed assumption against the baseline to see which months move."]
  ],
  "predictive-maintenance": [
    ["Fleet data", "Device observations feed the maintenance analysis."],
    ["XGBoost", "Ensemble models help identify devices that warrant investigation."],
    ["Triage", "The team reviews priorities and agrees on interventions with partners."]
  ],
  "geospatial-analysis": [
    ["Cell towers", "Relate disconnected devices to nearby network infrastructure."],
    ["Plotly map", "Plot incidents together to reveal clusters around a tower."],
    ["Investigation", "Check whether the cluster has a shared network cause before treating devices individually."]
  ],
  "data-pipelines": [
    ["Sources", "Extract records from Elasticsearch, PostgreSQL and TimescaleDB."],
    ["Python", "Validate types, handle missing values and remove duplicates before merging DataFrames."],
    ["Analysis", "Reuse the combined dataset across investigations to avoid repeating preparation."]
  ],
  "pit-wall": [
    [
      "Race APIs",
      "The refresh script reads race data from live APIs. It focuses on the latest completed race so the analysis starts with a settled result."
    ],
    [
      "Snapshot",
      "The script captures the result for reuse. Looking up the same snapshot keeps the underlying race consistent as you explore different comparisons."
    ],
    [
      "Dashboard",
      "React renders the briefing and Recharts draws the comparisons. A visitor can move from the result to the pace and strategy behind it."
    ]
  ],
  "apollo-fitness": [
    [
      "Preferences",
      "The starting point is what the person wants. In the example above, a training focus and available equipment narrow the exercise choices."
    ],
    [
      "Retrieval",
      "Retrieval-augmented generation (RAG) brings relevant context into the request. This gives the agents more to work with than the latest message alone."
    ],
    [
      "AI agents",
      "I use Python and LangChain to coordinate workout and meal suggestions. Each task draws on the preferences relevant to it."
    ],
    [
      "Plan",
      "The result is a suggested workout or meal plan. Compare the examples above to see how a change in equipment can lead to different exercise choices."
    ]
  ]
} as const;

export function hasWorkflow(slug: string): slug is keyof typeof workflows {
  return Object.hasOwn(workflows, slug);
}
