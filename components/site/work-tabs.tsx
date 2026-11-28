"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { work } from "../../content/site";

export function WorkTabs() {
  return (
    <Tabs.Root defaultValue={work.tabs[0].id}>
      <Tabs.List className="tabs" aria-label="Work areas">
        {work.tabs.map((tab) => (
          <Tabs.Trigger key={tab.id} className="tab" value={tab.id}>
            {tab.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {work.tabs.map((tab) => (
        <Tabs.Content key={tab.id} className="panel-work" value={tab.id}>
          <p className="lead">{tab.lead}</p>
          <ul>
            {tab.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
          <p className="stack mono">{tab.stack}</p>
          <p className="pend">
            {tab.pending.kind === "client" ? work.pendingLabel.client : work.pendingLabel.figure}{" "}
            <span>{tab.pending.value}</span>
          </p>
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
