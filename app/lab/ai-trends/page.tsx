import { readFile } from "node:fs/promises";

import { experiment } from "../../../lib/lab";
import { siteName, twitterHandle } from "../../../lib/site";

import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import CopyCode from "./CopyCode";
import { Timeline, Machine, Explorer, Backtest, Watchlist } from "./Charts";

const { title, summary: description, path } = experiment;
export const metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, siteName, url: path, type: "article" },
  twitter: {
    title,
    description,
    card: "summary_large_image",
    creator: twitterHandle,
  },
};

export default async function Trends() {
  const highlighter = await createHighlighterCore({
    engine: createJavaScriptRegexEngine(),
    langs: [import("@shikijs/langs/python")],
    themes: [
      import("@shikijs/themes/github-light-high-contrast"),
      import("@shikijs/themes/github-dark-high-contrast"),
    ],
  });
  const source = await readFile(
    process.cwd() + "/content/lab/study.py",
    "utf8",
  );
  const blocks = source
    .trim()
    .split("\n# %%\n")
    .map((code, index) => {
      const html = highlighter.codeToHtml(code, {
        lang: "python",
        themes: {
          light: "github-light-high-contrast",
          dark: "github-dark-high-contrast",
        },
      });
      return (
        <div className="c-cell" key={index}>
          <div className="c-cell__header">
            Python · {index + 1} / 6<CopyCode source={code} />
          </div>
          <div dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      );
    });

  return (
    <article className="c-lab c-notebook">
      <div className="c-byline">
        Aniket Arora <time dateTime="2027-01-02">2 January 2027</time>
      </div>
      <h1>{title}</h1>
      <p>
        It’s January 2. By the end of this year, which corner of AI will I wish
        I’d paid attention to earlier?
      </p>
      <p>
        Look back at diffusion models. In the year leading up to September 2021,
        only 14 out of 50,276 papers in my dataset had “diffusion models” in the
        title. Two years later, 623 did.
      </p>
      <p>
        In hindsight, it’s easy to say I should have been reading those 14
        papers.{" "}
        <b>
          In the moment, how would I have found them among the other 50,262?
        </b>
      </p>
      <Timeline />
      <p>
        Before making any guesses for 2027, I wanted to test whether the data
        could have warned me. I pulled 620,552 paper titles from arXiv and
        walked through ten years of AI research, one September at a time.
      </p>

      <h2>Could I Have Seen It Coming?</h2>
      <p>
        The premise is simple: if a specific phrase starts appearing in more
        paper titles, it might be an early signal that the research community is
        about to pile into that idea.
      </p>
      <p>
        Each September, I tested two ways of picking five phrases to watch—both
        drawn from terms that were already gaining ground:
      </p>
      <ul>
        <li>
          <b>Popularity</b> picked the five phrases that appeared most
          frequently overall.
        </li>
        <li>
          <b>Momentum</b> gave smaller phrases a shot if they were accelerating
          fast enough.
        </li>
      </ul>
      <p>
        Because total AI research volume grows every year, I measured mentions
        per 10,000 titles. To qualify as a breakout, a phrase had to grow by at
        least 50% the following year and increase by at least 5 mentions per
        10,000 titles. (Without that floor, a phrase jumping from one paper to
        two would look like a massive win.)
      </p>
      <Machine />

      <h3>How the two strategies performed</h3>
      <p>
        Both methods missed diffusion models in 2021. By the time momentum
        flagged them in 2023, the surge was already underway.
      </p>
      <p>
        Momentum did catch “language models” in 2021, though. A year later, it
        had climbed from 72 mentions per 10,000 titles to 104—falling just short
        of the 108 needed to qualify as a win. I scored it as a miss. The
        following year, it hit 337.
      </p>
      <p>
        That alone is a decent argument for giving a reading list more than 12
        months. Still, to keep the test fair, I stuck to the same rule across
        all ten rounds from 2016 to 2025:
      </p>
      <Backtest />
      <p>
        <b>
          Momentum caught 14 breakouts out of 50 picks, compared to just 3 for
          popularity.
        </b>{" "}
        (Lowering the growth bar from 50% to 25% pushed the scores to 27 and 10,
        respectively.)
      </p>
      <p>
        Even in the best year, there was a quirk: in 2023, momentum spent two of
        its five slots on “diffusion model” and “diffusion models.” A single
        letter earned an extra pick.
      </p>

      <h2>My List for 2027</h2>
      <p>
        Momentum still missed 36 of its 50 picks. Even so, I’d much rather start
        there than chase whatever is already at the top of the leaderboard.
      </p>
      <p>
        Using the last full year of data (ending September 2026), momentum
        surfaced five phrases:
      </p>
      <ul>
        <li>long horizon (825 titles, up from 127)</li>
        <li>LLM agents (1,063 titles, up from 276)</li>
        <li>language action</li>
        <li>action models</li>
        <li>world models (698 titles)</li>
      </ul>
      <Watchlist />
      <p>
        Taken alone, “long horizon” tells me very little—a weather forecast and
        a robot making breakfast both require planning ahead. Reading it
        alongside the other four phrases makes the picture much clearer. Here is
        how I translate those five terms into three themes to watch in 2027:
      </p>

      <h3>1. AI agents that can recover from mistakes</h3>
      <p>
        Pair “LLM agents” with “long horizon” and the focus shifts to tasks that
        take hours rather than seconds. If an agent discovers a mistake near the
        end of a long run, can it trace the damage back through its own work and
        fix only the parts that broke?
      </p>
      <h3>2. Robots that adapt when something moves</h3>
      <p>
        “Language action” and “action models” usually stem from the same phrase:
        vision-language-action models, which connect what a robot sees with what
        you ask it to do. What interests me is the moment you slide the mug out
        of the way while the robot is reaching for it. Does it adjust course in
        time?
      </p>
      <h3>3. World models that can predict failure</h3>
      <p>
        World models let a system simulate what might happen before it commits
        to an action. I’d love to apply that to Pit Wall, my Formula 1 strategy
        project. Fresh tyres look great on paper—can the model also foresee that
        pitting now will leave my driver stuck behind a slower car for five
        laps?
      </p>
      <Explorer />

      <h2 id="reading-list">Where I’d Start Reading</h2>
      <p>
        Because my dataset cuts off in September 2026, I searched December’s
        arXiv submissions for fresh examples of those three themes. These aren’t
        ranked by title counts—just four papers worth reading first.
      </p>
      <h3>Agent recovery</h3>
      <ul>
        <li>
          <a href="https://arxiv.org/abs/2612.38997">When Tools Drift</a> (23
          December 2026): Imagine a tool quietly switches from kilometres to
          miles. Nothing crashes; it still hands back a number. The authors
          found that agents rarely tried to course-correct when tools changed
          without warning. They then trained an agent to recover and reported
          gains across four datasets.
        </li>
        <li>
          <a href="https://arxiv.org/abs/2612.37611">DeepSWE-Pro</a> (22
          December 2026): Say an agent fixes a broken calculation. Did it also
          remember to update the chart, the export, and the tests? This
          benchmark gave coding agents 227 tasks with interdependent
          requirements. The best of nine models solved just under half on its
          first try.
        </li>
      </ul>
      <h3>Robots that notice trouble</h3>
      <ul>
        <li>
          <a href="https://arxiv.org/abs/2612.35168">
            When Visual Signals Fade
          </a>{" "}
          (21 December 2026): When robots failed, what they were seeing tended
          to carry less weight in their actions. The researchers used that
          pattern to flag failures. I want to know how early a robot can spot
          that drift—while it still has time to adjust its grip.
        </li>
      </ul>
      <h3>World models</h3>
      <ul>
        <li>
          <a href="https://arxiv.org/abs/2612.11851">WorldTruth</a> (7 December
          2026): Sometimes a robot misses a grasp in reality, yet the world
          model simulating that exact move shows the robot succeeding. The
          authors built a framework to test how faithfully these models
          reproduce failure. I’d want to run that check before trusting any
          model to call a race strategy.
        </li>
      </ul>
      <p>
        If I had to bet on just one of these areas, I’d pick{" "}
        <b>agent recovery</b>. The breakthrough that would actually change how I
        work is an agent that notices the switch to miles, tracks down every
        chart it corrupted, and fixes them before I ever open the report.
      </p>

      <h2>How I Got the Numbers</h2>
      <p>
        If you want to verify the counts or run your own tweaks, execute the six
        blocks below in order inside an empty folder. I used Python 3.12, DuckDB
        2.0.1, NumPy 2.6.0, and scikit-learn 1.10.0. (Note: the{" "}
        <a href="https://huggingface.co/datasets/librarian-bots/arxiv-metadata-snapshot/tree/c428226b689a0e17db2cd55265133b9eca15d97f">
          initial download
        </a>{" "}
        is several gigabytes.)
      </p>
      <h3>1. Selecting the papers</h3>
      <p>
        I pulled papers tagged under AI, language, computer vision, machine
        learning, and robotics. Papers cross-listed across multiple categories
        were only counted once.
      </p>
      {blocks[0]}
      <h3>2. Extracting two-word phrases</h3>
      <p>
        I tracked adjacent word pairs, normalizing hyphens so “long-horizon” and
        “long horizon” merged. Each title gets one vote per pair, even if it
        repeats the phrase. Single words and standalone abbreviations like “RAG”
        were excluded. Papers are grouped by their arXiv ID month, with each
        year running October through September to capture a full 12 months for
        2026.
      </p>
      {blocks[1]}
      <h3>3. Scoring the top five</h3>
      <p>
        A phrase had to appear in at least ten titles and grow its share over
        the prior year. To score momentum, I combined absolute gain (mentions
        per 10,000) with relative growth—adding 5 to both years’ rates before
        dividing so phrases starting near zero wouldn’t dominate the rankings.
      </p>
      {blocks[2]}
      <h3>4. Evaluating past picks</h3>
      <p>
        Each method earned a point whenever a pick met both growth thresholds
        the following year. The 2026 picks are excluded from the tally since the
        jury is still out.
      </p>
      {blocks[3]}
      <h3>5. Clustering related terms</h3>
      <p>
        For visual browsing, I clustered the 120 most common phrases from the
        final year into six groups based on the other words appearing alongside
        them. This didn’t influence the predictions.
      </p>
      {blocks[4]}
      <h3>6. Exporting examples</h3>
      <p>
        Finally, I pulled up to three example papers per phrase and year,
        ordered by arXiv ID. Because they’re simply the first matches, you may
        find stronger examples further down the list.
      </p>
      {blocks[5]}
      <h2>Caveats</h2>
      <p>
        Hindsight always flatters the rules: I already knew how the past decade
        unfolded when I chose those thresholds. Authors also update titles and
        categories over time, so today’s snapshot may look slightly different
        from what was live in 2021. The 2026 picks give me a clean out-of-sample
        test before we know the outcome.
      </p>
      <p>
        One refinement I’d like to borrow from{" "}
        <a href="https://arxiv.org/abs/2606.12828">
          Khanbayov and Kurban’s work on AI conferences
        </a>{" "}
        is tracking cross-pollination. If both robotics and language researchers
        start using the same phrase, does it tend to stick around longer?
      </p>
    </article>
  );
}
