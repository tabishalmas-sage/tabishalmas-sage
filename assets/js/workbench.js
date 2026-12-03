function initWorkbench() {
  const dialog = document.getElementById("delivery-workbench");
  if (typeof dialog.showModal !== "function") return;

  const desktop = document.querySelector(".workbench-desktop");
  const workbench = desktop.querySelector(".workbench");
  const background = desktop.querySelector(".workspace-background");
  const miniForm = desktop.querySelector(".mini-prompt");
  const miniInput = document.getElementById("mini-input");
  const shortcut = desktop.querySelector(".desktop-shortcut");
  const hint = document.getElementById("shortcut-hint");
  const launcher = document.querySelector(".workbench-launcher");
  const expand = desktop.querySelector(".workbench-expand");
  const screen = dialog.querySelector(".console-screen");
  const transcript = document.getElementById("console-transcript");
  const form = dialog.querySelector(".console-form");
  const input = document.getElementById("console-input");
  const promptPath = dialog.querySelector(".console-path");
  const status = document.getElementById("console-stage");
  const tourBar = dialog.querySelector(".console-tour");
  const suggestions = dialog.querySelector(".console-suggestions");
  const tourBack = tourBar.querySelector("[data-tour-back]");
  const tourNext = tourBar.querySelector("[data-tour-next]");
  const tourDots = [...tourBar.querySelectorAll(".tour-progress li")];
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const stages = [
    {
      command: "plan", label: "Plan", tool: "Jira / Confluence",
      work: ["Ask who gets the case, and what happens when nobody does.", "Check which automation, permissions and APIs the change touches.", "Split the ticket; call out dependencies and unanswered questions."],
      gate: "We agree what 'done' looks like, how to test it and what to do if it goes wrong.",
      why: "If two people read the story differently, a quick conversation beats a week of rework.",
      artifact: "A Jira story with acceptance criteria, dependencies and the decisions we made.",
    },
    {
      command: "design", label: "Design", tool: "Salesforce / design notes",
      work: ["Decide whether this needs Flow, Apex, LWC or just configuration.", "Think past the happy path: bulk data, limits and automation order.", "Walk through access, test data, release steps and recovery."],
      gate: "Someone else has challenged the design, including access and failure paths.",
      why: "A query in a loop or a recursive Flow is easier to fix on paper than in production.",
      artifact: "A short design note: the choice, the alternatives and the things to test.",
    },
    {
      command: "build", label: "Build", tool: "VS Code / Git / Salesforce CLI",
      work: ["Start a branch; retrieve what the ticket actually needs.", "Keep Apex bulk-safe, errors useful and the diff readable.", "Write the tests now. Include the permission changes too."],
      gate: "The branch contains the change, its dependencies and tests worth reading.",
      why: "Unexpected metadata in the diff? Find out why before asking someone to review it.",
      artifact: "A focused branch with code, tests and the permissions needed to use it.",
    },
    {
      command: "review", label: "Test & review", tool: "Tests / QA / pull request",
      work: ["Test one record, a batch, bad input and the wrong permissions.", "Check API mocks, async work and the LWC/Flow paths around it.", "Review the queries and errors; give QA steps they can repeat."],
      gate: "Review comments are resolved and the tests explain more than a coverage percentage.",
      why: "A green test with no useful assertion is a very confident shrug.",
      artifact: "A reviewed PR, test results and QA notes that don't need a meeting to explain.",
    },
    {
      command: "ci", label: "Validate CI", tool: "GitHub Actions / validation org",
      work: ["Let Actions run static checks, Apex tests and metadata validation.", "Keep org secrets out of logs and untrusted pull requests.", "Check the green result belongs to this revision, not yesterday's."],
      gate: "The required checks and review pass for the exact commit we're merging.",
      why: "Red means read the logs, fix the cause and run it again. Not 'rerun until lucky'.",
      artifact: "A validation result and useful logs linked to the PR and commit.",
    },
    {
      command: "release", label: "Release", tool: "UAT / approvals / deployment",
      work: ["Take the reviewed revision through UAT, with its dependencies.", "Write the release notes, manual steps and recovery plan.", "Validate the production scope and get approval before deploying."],
      gate: "UAT accepted, validation valid, release owner happy to say yes.",
      why: "No approval, no deploy. And rolling back metadata won't magically restore lost data.",
      artifact: "The approved commit, validation ID, release steps and a named recovery owner.",
    },
    {
      command: "operate", label: "Operate", tool: "Smoke checks / logs / handover",
      work: ["Check routing, permissions and APIs as the people using them.", "Look at failures and limits; reproduce problems before guessing.", "Update the runbook and make sure follow-up work has an owner."],
      gate: "Smoke checks done, support in the loop, loose ends assigned.",
      why: "A deploy finishing is not the same as the feature working. Check both.",
      artifact: "Post-release checks, support notes and regression tests for anything we found.",
    },
  ];
  const lessons = new Map([
    ["sf", "Salesforce CLI: the bridge between your local project and an org.\nTry sf org list, sf project retrieve start or sf apex run test."],
    ["sf org list", "Lists the orgs your local CLI knows about, including their aliases.\nUseful before asking: which sandbox am I actually pointing at?"],
    ["sf org login web", "Opens a browser to authorise an org for the CLI.\nIn a real terminal, give it an alias and check the login URL. No login opens here."],
    ["sf project retrieve start", "Brings metadata from an org into your local project.\nUse --metadata or --manifest to keep the retrieve focused, then read the Git diff."],
    ["sf apex run test", "Runs Apex tests in the target org.\nStart with the tests near your change; look at assertions and failures, not just coverage."],
    ["sf project deploy validate", "Validates a metadata deployment without applying the changes.\nThis catches missing dependencies and test failures before the release."],
    ["sf project deploy quick", "Deploys using an eligible successful validation job.\nThe reviewed revision and approval still matter. Quick doesn't mean unchecked."],
    ["sf project deploy start", "Deploys project metadata to a target org.\nIn a real terminal this changes the org. Check the target, scope and approval first."],
    ["sfdx", "The older Salesforce CLI command style. You'll still meet it in existing repos.\nTry sfdx force:org:list or sfdx force:source:retrieve to see the modern equivalent."],
    ["sfdx force:org:list", "The familiar older spelling for listing authorised orgs.\nModern command: sf org list"],
    ["sfdx force:source:retrieve", "Retrieves metadata from an org into a source-format project.\nModern command: sf project retrieve start"],
    ["sfdx force:source:deploy", "Deploys source-format metadata to an org.\nModern command: sf project deploy start. Same need to double-check the target."],
    ["sfdx force:apex:test:run", "Runs Apex tests in an org.\nModern command: sf apex run test"],
    ["git", "Tracks changes so a release is more specific than 'the stuff in my sandbox'.\nTry git status, git diff, git log or git switch."],
    ["git status", "Shows your branch, changed files and what's staged.\nA useful first look before committing anything."],
    ["git diff", "Shows what changed, line by line.\nRead the metadata diff too. That unrelated profile change didn't invite itself."],
    ["git log", "Shows commit history: who changed what, and the message they left.\nTry git log --oneline in a real repo for the short version."],
    ["git switch", "Changes branches; -c creates a new one.\nExample: git switch -c fix/case-routing. Keep a ticket's changes together."],
    ["git add", "Stages selected changes for the next commit. It doesn't commit or push them.\nExample: git add force-app/. Review the selection with git diff --staged."],
    ["git commit", "Records the staged changes locally with a message.\nDescribe the reason, not just 'fixed stuff'. Future-you has questions."],
    ["git push", "Sends local commits to a remote repository.\nA push isn't automatically a Salesforce deployment; that depends on the pipeline."],
    ["git pull", "Fetches remote changes and integrates them into your branch.\nCheck the working tree first; resolve conflicts rather than picking a side blindly."],
  ]);
  const virtualFiles = new Map([
    ["README.md", "Hey, I'm Tabish. Salesforce Developer / Integrations / DevOps.\n\nThis little workspace is a way to look around my work.\nTry tour for a case-routing change, or cd docs and ls for release notes."],
    ["force-app/README.md", "This is where Salesforce metadata normally lives:\nApex, LWC, Flows, permission sets and friends.\n\nTry sf project retrieve start to learn how it gets here."],
    ["docs/release-notes.md", "Case-routing change / example release notes\n\nBefore: agree routing rules and check access.\nDuring: validate the reviewed commit, get approval, deploy.\nAfter: check routing as a real user, inspect failures, tell support.\nRecovery: name the owner and the steps before they're needed."],
    [".github/workflows/README.md", "GitHub Actions workflow files live in this folder.\nA delivery pipeline can lint, run tests and validate metadata before merge.\n\nTry ci fail, ci fix, approve, then ship to walk through the gates."],
  ]);
  const directories = ["", "force-app", "docs", ".github", ".github/workflows"];
  const facts = [
    "Salesforce has three major releases a year: Spring, Summer and Winter. The release notes never stay read for long.",
    "15-character record IDs are case-sensitive. The 18-character form adds a checksum for case-insensitive systems.",
    "SOQL has no SELECT *. You have to name the fields. Your future query plan might thank you.",
    "For standard object DML, a trigger batch can contain up to 200 records. Your test data deserves some company.",
    "Apex 'with sharing' enforces record sharing, not object and field permissions. CRUD/FLS still needs attention.",
    "@TestSetup shares the data setup, not each test's changes. Tests in the class still get isolated data.",
    "Custom fields usually end in __c; relationship traversal uses __r. One letter, a different sort of query.",
  ];
  const commands = ["help", "tour", "next", "back", "pipeline", ...stages.map((stage) => stage.command), "gate", "why", "artifact", "approve", "ship", "whoami", "coffee", "clear", "reset", "minimize", "exit", "sf", "sfdx", "git", "cat", "ls", "cd", "dir", "pwd"];
  const completions = [...new Set([...commands, ...lessons.keys(), "ci run", "ci fail", "ci fix", "cat README.md", "cat release-notes.md", "cd docs", "cd force-app", "cd ..", "ls -a"])];
  const history = [];
  let historyIndex = 0;
  let draft = "";
  let stageIndex = -1;
  let touring = false;
  let ci = "not run";
  let approved = false;
  let shipped = false;
  let minimizedExpanded = false;
  let flight = null;
  let finishFlight = null;
  let openFlight = null;
  let cwd = "";
  let lastFact = -1;

  function write(text, kind = "response") {
    const entry = document.createElement("pre");
    entry.className = `console-entry console-${kind}`;
    entry.textContent = text;
    transcript.append(entry);
    while (transcript.children.length > 80) transcript.firstElementChild.remove();
    screen.scrollTop = screen.scrollHeight;
  }

  function updateStatus() {
    status.textContent = stageIndex < 0 ? "Ready to explore" : `${stageIndex + 1} / 7 - ${stages[stageIndex].label}`;
    status.dataset.ci = ci;
    tourBar.hidden = !touring;
    suggestions.hidden = touring;
    if (!touring) return;
    tourBack.disabled = stageIndex <= 0;
    const last = stageIndex === stages.length - 1;
    tourNext.textContent = last ? "Finish tour ✓" : `Next: ${stages[stageIndex + 1].label} →`;
    tourNext.setAttribute("aria-label", last ? "Finish tour" : `Next step: ${stages[stageIndex + 1].label}`);
    tourDots.forEach((dot, step) => {
      dot.classList.toggle("is-done", step < stageIndex);
      dot.classList.toggle("is-current", step === stageIndex);
    });
  }

  function endTour() {
    touring = false;
    updateStatus();
  }

  function welcome() {
    const checklist = document.createElement("pre");
    checklist.className = "console-entry console-checklist";
    const heading = document.createElement("span");
    heading.className = "console-checklist-heading";
    heading.textContent = "# before touching that trigger";
    checklist.append(heading);
    ["reproduce the problem", "check the logs, data + access", "fix the cause, test the edges"].forEach((step, index) => {
      const number = document.createElement("span");
      number.className = "console-checklist-number";
      number.textContent = `0${index + 1}`;
      checklist.append("\n", number, `  ${step}`);
    });
    const deskHeading = document.createElement("span");
    deskHeading.className = "console-checklist-heading";
    deskHeading.textContent = "# usually on my desk";
    checklist.append("\n\n", deskHeading);
    ["Apex, LWC, Flow + APIs", "reviews, tests + permissions", "release checks + a debug log"].forEach((item) => {
      const topic = document.createElement("span");
      topic.className = "console-checklist-topic";
      topic.textContent = item;
      checklist.append("\n", topic);
    });
    transcript.append(checklist);
    write("Hey. Welcome to my corner of the org.", "welcome");
    write("ls to look around. sf to talk CLI. tour to follow a change.\nhelp if you're lost. coffee if it's been that kind of day.", "welcome");
  }

  function unknown(command) {
    let index = Math.floor(Math.random() * facts.length);
    if (index === lastFact) index = (index + 1) % facts.length;
    lastFact = index;
    write(`No notes for "${command}" yet. Try help, ls or sf org list.`, "error");
    write(`While you're here: ${facts[index]}`, "hint");
  }

  function resolvePath(value) {
    const root = value === "~" || value.startsWith("~/") || value.startsWith("/");
    const parts = root ? [] : cwd.split("/").filter(Boolean);
    for (const part of value.replace(/^~\/?/, "").split("/")) {
      if (!part || part === ".") continue;
      if (part === "..") {
        if (!parts.length) {
          write("That's above this little workspace. Try cd ~ to head home.", "error");
          return null;
        }
        parts.pop();
      } else parts.push(part);
    }
    return parts.join("/");
  }

  function browse(command, args) {
    if (command === "pwd") {
      if (args.length) write("Usage: pwd\nPrints your current folder. No arguments needed.", "error");
      else write(`~/salesforce${cwd ? `/${cwd}` : ""}\n\npwd prints the current working directory.`);
      return;
    }
    const showHidden = command === "dir" || args.some((arg) => ["-a", "-la", "-al"].includes(arg));
    const showDetails = args.some((arg) => ["-l", "-la", "-al"].includes(arg));
    const paths = command === "ls" || command === "dir" ? args.filter((arg) => !["-a", "-l", "-la", "-al"].includes(arg)) : args;
    if (paths.length > 1 || paths.some((arg) => arg.startsWith("-"))) {
      write(`Usage: ${command}${command === "cat" ? " <file>" : " [folder]"}\nOne workspace path at a time; ls also understands -a and -l.`, "error");
      return;
    }
    if (command === "cat" && !paths.length) {
      write("cat prints a file's contents. Try cat README.md, or cd docs then cat release-notes.md.");
      return;
    }
    const path = resolvePath(paths[0] || (command === "cd" ? "~" : "."));
    if (path === null) return;
    if (command === "cat") {
      if (virtualFiles.has(path)) write(virtualFiles.get(path));
      else write(`No file at ${path || "~"}. Try ls to see what's here.`, "error");
    } else if (command === "cd") {
      if (!directories.includes(path)) write(`Not a workspace folder: ${path}. Try ls, or cd ~.`, "error");
      else {
        cwd = path;
        promptPath.textContent = cwd ? cwd.split("/").pop() : "~";
        promptPath.title = `~/salesforce${cwd ? `/${cwd}` : ""}`;
        write(`~/salesforce${cwd ? `/${cwd}` : ""}\n\ncd changes folders. Try ls, cat README.md or cd .. next.`);
      }
    } else if (virtualFiles.has(path)) {
      write(path.split("/").pop());
    } else if (!directories.includes(path)) {
      write(`No workspace folder at ${path}. Try ls or cd ~.`, "error");
    } else {
      const prefix = path ? `${path}/` : "";
      const children = [...directories.filter(Boolean).map((folder) => `${folder}/`), ...virtualFiles.keys()]
        .filter((entry) => entry.startsWith(prefix) && entry !== prefix)
        .map((entry) => entry.slice(prefix.length))
        .filter((entry) => !entry.replace(/\/$/, "").includes("/") && (showHidden || !entry.startsWith(".")));
      const listing = children.sort().map((entry) => showDetails ? `${entry.endsWith("/") ? "folder" : "file  "}  ${entry}` : entry);
      write(`${command === "dir" ? "dir is the Windows directory-listing command; ls is its Unix cousin." : "ls lists files. Add -a to include dotfolders."}${showDetails ? "\n-l asks for file details. This workspace shows names and kinds." : ""}\n\n${listing.join("\n")}\n\nTry cd docs, cat README.md or pwd.`);
    }
  }

  function explain(command, args) {
    const text = [command, ...args].join(" ").toLowerCase();
    const key = args.length === 1 && args[0] === "--help" ? command : [...lessons.keys()]
      .sort((a, b) => b.length - a.length)
      .find((entry) => text === entry || (entry.includes(" ") && text.startsWith(`${entry} `)));
    if (!key) unknown(text);
    else {
      write(`${key}\n\n${lessons.get(key)}`);
      if (text !== key && args[0] !== "--help") write("Extra arguments stay as text here; these are command notes, not a connected shell.", "hint");
    }
  }

  function showStage(index) {
    stageIndex = index;
    const stage = stages[index];
    write(`${index + 1} / 7 - ${stage.label}  [${stage.tool}]\n\n${stage.work.map((task) => `  - ${task}`).join("\n")}\n\n${touring ? "Tap Next below (or type next). gate, why and artifact dig deeper." : "Try gate, why or artifact for a closer look. Use next to continue."}`);
    updateStatus();
  }

  function execute(raw) {
    if (!raw.trim()) {
      write("Type help to see the available commands.", "error");
      return;
    }
    write(`ta ${cwd ? `~/${cwd}` : "~"} $ ${raw}`, "command");
    if (history[history.length - 1] !== raw) history.push(raw);
    if (history.length > 40) history.shift();
    historyIndex = history.length;
    draft = input.value;
    const [name, ...args] = raw.trim().split(/\s+/);
    const command = name === "?" ? "help" : name.toLowerCase();
    if (!commands.includes(command)) {
      unknown(name);
      return;
    }
    if (["ls", "dir", "cd", "cat", "pwd"].includes(command)) {
      browse(command, args);
      return;
    }
    if (["sf", "sfdx", "git"].includes(command)) {
      explain(command, args);
      return;
    }
    if (command !== "ci" && args.length > 0) {
      write(`Usage: ${command}\nThis one doesn't take arguments. Try help for more.`, "error");
      return;
    }
    const index = stages.findIndex((stage) => stage.command === command);
    if (index >= 0 && args.length === 0) {
      showStage(index);
      if (command === "ci") write("Try ci fail to break a check, then ci fix to put it right.", "hint");
      if (command === "release") write("Try ship. It won't let you skip the quality gates.", "hint");
      return;
    }
    switch (command) {
      case "help":
        write("ls / dir / cd / pwd    Look around this little workspace\ncat README.md         Read a file (try cd docs too)\nsf / sfdx / git       What the everyday CLI commands do\ntour / next / back    Follow a case-routing change\nplan design build    Jump straight to a stage\nreview ci release    Tests, pipeline and release\noperate / pipeline   After deploy / the whole route\ngate why artifact    When it's ready, what blocks it, notes\nci run|fail|fix       Break a check, then fix the cause\napprove / ship       See why the release gates matter\nwhoami / coffee      Me / the other dependency\nclear / reset        Clear output / start fresh\nminimize / exit      Into the dock / back to the page");
        break;
      case "tour":
        touring = true;
        write("The ticket: improve case intake and routing.\nLet's follow it from the first question to the checks after release.", "hint");
        showStage(0);
        break;
      case "next":
        if (stageIndex === stages.length - 1) {
          touring = false;
          write("That's the ticket, all the way through. Try a gate, coffee, or ls for a look around.");
        } else {
          touring = true;
          showStage(stageIndex + 1);
        }
        break;
      case "back":
        if (stageIndex <= 0) write("You're at the beginning. Try tour or next.");
        else {
          touring = true;
          showStage(stageIndex - 1);
        }
        break;
      case "pipeline":
        write(`${stages.map((stage, step) => `${step === stageIndex ? ">" : " "} ${step + 1}. ${stage.command.padEnd(8)} ${stage.label}`).join("\n")}\n\nThis ticket's gates\nCI: ${ci} / approval: ${approved ? "recorded" : "pending"} / release: ${shipped ? "shipped" : "not shipped"}`);
        break;
      case "gate":
      case "why":
      case "artifact":
        if (stageIndex < 0) write("Choose a stage first: try tour, plan or ci.", "hint");
        else write(`${stages[stageIndex].label} / ${command}\n\n${stages[stageIndex][command]}`);
        break;
      case "ci":
        if (args.length !== 1 || !["run", "fail", "fix"].includes(args[0].toLowerCase())) {
          write("Usage: ci | ci run | ci fail | ci fix", "error");
        } else if (args[0].toLowerCase() === "fix" && ci !== "failed") {
          write("Nothing broken here. Try ci fail, or ci run.", "hint");
        } else {
          stageIndex = 4;
          approved = false;
          shipped = false;
          ci = args[0].toLowerCase() === "fail" ? "failed" : "passed";
          if (ci === "failed") {
            write("Check failed. The bulk test found SOQL inside a loop.\n\nOne case was fine. A batch wasn't.\nMerge and release stay blocked. Try ci fix.", "error");
          } else {
            write(`Checks green for our case-routing ticket.\n\n${args[0].toLowerCase() === "fix" ? "Query out of the loop. Bulk assertion added. Revalidated.\n" : ""}Lint, tests and metadata validation: all clear.\nNext up: approve, then ship.`);
          }
        }
        break;
      case "approve":
        if (ci !== "passed") write("Not yet. Validation needs to be green first.\nTry ci run, or ci fix if you broke the check.", "error");
        else {
          approved = true;
          write("Approval recorded for this ticket.\nUAT checked, release owner on board, protected environment ready.\nTry ship.");
        }
        break;
      case "ship":
        if (shipped) write("This ticket's already through the gate. Try operate or reset.");
        else if (ci !== "passed" || !approved) write("Nice try. Green checks AND approval first.\nTry ci run, then approve, then ship.", "error");
        else {
          shipped = true;
          stageIndex = 5;
          write("Our ticket made it through the release gates.\nSame reviewed commit, approved scope, release steps recorded.\nNext: operate. A green deploy isn't the end of the story.");
        }
        break;
      case "whoami":
        write("Tabish / Salesforce Developer / Integrations / DevOps\n\nUsually somewhere between an Apex class, an API and a debug log.");
        break;
      case "coffee":
        write("  ( (\n   ) )\n .----.\n |____|]\n '----'\n\nCoffee break. The quality gate stays on.");
        break;
      case "clear":
        transcript.replaceChildren();
        break;
      case "reset":
        stageIndex = -1;
        touring = false;
        ci = "not run";
        approved = false;
        shipped = false;
        history.length = 0;
        historyIndex = 0;
        draft = "";
        cwd = "";
        promptPath.textContent = "~";
        promptPath.title = "~/salesforce";
        input.value = "";
        transcript.replaceChildren();
        welcome();
        break;
      case "minimize":
        minimizeWindow();
        break;
      case "exit":
        setWindowState("open");
        break;
      default:
        throw new Error(`Unhandled workbench command: ${command}`);
    }
    updateStatus();
  }

  function stopFlight() {
    if (openFlight) openFlight.cancel();
    if (flight) {
      flight.onfinish = null;
      flight.oncancel = null;
      flight.cancel();
    }
    flight = null;
    finishFlight = null;
    workbench.classList.remove("is-minimizing");
    dialog.classList.remove("is-minimizing");
    launcher.classList.remove("is-arriving");
  }

  function setWindowState(state) {
    stopFlight();
    shortcut.classList.remove("needs-attention");
    launcher.classList.remove("needs-attention");
    if (!workbench.hidden) desktop.style.setProperty("--workspace-height", `${workbench.offsetHeight}px`);
    if (state === "minimized") minimizedExpanded = dialog.open;
    if (state === "closed") minimizedExpanded = false;
    if (dialog.open) dialog.close();
    document.body.classList.remove("workbench-modal-open");
    desktop.dataset.workbenchState = state;
    workbench.hidden = state !== "open";
    setBackgroundInert(state === "open");
    shortcut.hidden = state !== "closed";
    launcher.hidden = state !== "minimized";
    if (state === "closed") {
      hint.textContent = "Double-click the icon to reopen. On touch, tap once; with a keyboard, use Enter or Space.";
      shortcut.classList.add("needs-attention");
      shortcut.focus({ preventScroll: true });
      shortcut.scrollIntoView({ behavior: motion.matches ? "auto" : "smooth", block: "center" });
    } else if (state === "minimized") {
      hint.textContent = "Your terminal is in the side dock. Restore it whenever you're ready.";
      launcher.classList.add("needs-attention");
      launcher.focus({ preventScroll: true });
    } else {
      expand.focus({ preventScroll: true });
    }
    window.dispatchEvent(new Event("resize"));
  }

  function minimizeWindow() {
    if (flight) return;
    if (openFlight) openFlight.cancel();
    const source = dialog.open ? dialog : workbench;
    if (motion.matches || typeof source.animate !== "function") {
      setWindowState("minimized");
      return;
    }
    launcher.hidden = false;
    launcher.classList.add("is-arriving");
    const from = source.getBoundingClientRect();
    const to = launcher.getBoundingClientRect();
    const dx = to.left + to.width / 2 - from.left - from.width / 2;
    const dy = to.top + to.height / 2 - from.top - from.height / 2;
    if (source === dialog) {
      desktop.style.setProperty("--workspace-height", `${workbench.offsetHeight}px`);
      workbench.hidden = true;
      setBackgroundInert(false);
    }
    source.classList.add("is-minimizing");
    flight = source.animate([
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * .25}px, ${dy * .08}px) scale(.93, .97)`, opacity: .9, offset: .4 },
      { transform: `translate(${dx}px, ${dy}px) scale(${to.width / from.width}, ${to.height / from.height})`, opacity: .05 },
    ], { duration: 560, easing: "cubic-bezier(.4, .02, .22, 1)", fill: "forwards" });
    finishFlight = () => setWindowState("minimized");
    flight.onfinish = finishFlight;
    flight.oncancel = finishFlight;
  }

  function updateViewport() {
    if (finishFlight) finishFlight();
    const viewport = window.visualViewport;
    const height = viewport ? viewport.height : window.innerHeight;
    const top = viewport ? viewport.offsetTop : 0;
    const margin = window.innerWidth <= 760 ? 10 : 20;
    dialog.style.setProperty("--terminal-height", `${height}px`);
    dialog.style.setProperty("--terminal-top", `${top + margin}px`);
    shortcut.querySelector(".shortcut-instruction").textContent = window.matchMedia("(pointer: coarse)").matches ? "Tap to open" : "Double-click to open";
  }

  function setBackgroundInert(inert) {
    background.inert = inert;
    if (inert) background.setAttribute("aria-hidden", "true");
    else background.removeAttribute("aria-hidden");
  }

  function animateOpen() {
    if (openFlight) openFlight.cancel();
    if (motion.matches || workbench.hidden || typeof dialog.animate !== "function") return;
    const from = workbench.getBoundingClientRect();
    const to = dialog.getBoundingClientRect();
    if (!from.width || !from.height || !to.width || !to.height) return;
    const dx = from.left + from.width / 2 - to.left - to.width / 2;
    const dy = from.top + from.height / 2 - to.top - to.height / 2;
    dialog.classList.add("is-opening");
    openFlight = dialog.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width}, ${from.height / to.height})`, opacity: .55 },
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
    ], { duration: 420, easing: "cubic-bezier(.2, .8, .2, 1)" });
    openFlight.onfinish = openFlight.oncancel = () => {
      openFlight = null;
      dialog.classList.remove("is-opening");
    };
  }

  function showTerminal(focusInput = false) {
    updateViewport();
    dialog.showModal();
    animateOpen();
    document.body.classList.add("workbench-modal-open");
    if (!focusInput && (window.innerWidth <= 760 || window.matchMedia("(pointer: coarse)").matches)) dialog.querySelector(".walkthrough-return").focus({ preventScroll: true });
    else input.focus({ preventScroll: true });
    screen.scrollTop = transcript.querySelector(".console-command") ? screen.scrollHeight : 0;
  }

  function restoreFromShortcut() {
    setWindowState("open");
    desktop.scrollIntoView({ behavior: motion.matches ? "auto" : "smooth", block: "center" });
  }

  document.querySelectorAll("[data-workbench-action]").forEach((button) => {
    button.addEventListener("click", () => {
      switch (button.dataset.workbenchAction) {
        case "expand": showTerminal(); break;
        case "restore": setWindowState("open"); break;
        case "close": setWindowState("closed"); break;
        case "minimize": minimizeWindow(); break;
        default: throw new Error(`Unknown workbench action: ${button.dataset.workbenchAction}`);
      }
    });
  });
  miniInput.addEventListener("input", () => {
    if (!miniInput.value) return;
    input.value = miniInput.value;
    miniInput.value = "";
    miniForm.classList.remove("has-value");
    showTerminal(true);
    input.setSelectionRange(input.value.length, input.value.length);
  });
  miniForm.addEventListener("submit", (event) => {
    event.preventDefault();
    showTerminal(true);
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const raw = input.value;
    input.value = "";
    execute(raw);
    if (dialog.open && !flight) input.focus({ preventScroll: true });
  });
  dialog.querySelectorAll("[data-console-command]").forEach((button) => {
    button.addEventListener("click", () => {
      execute(button.dataset.consoleCommand);
      if (window.innerWidth > 760) input.focus({ preventScroll: true });
      else if (button.disabled || !button.offsetParent) screen.focus({ preventScroll: true });
    });
  });
  tourBar.querySelector("[data-tour-end]").addEventListener("click", () => {
    endTour();
    write("Tour paused. Type tour to start again, or next to carry on.", "hint");
    if (window.innerWidth > 760) input.focus({ preventScroll: true });
  });
  screen.addEventListener("click", () => {
    if (!window.getSelection().toString()) input.focus({ preventScroll: true });
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIndex === history.length) draft = input.value;
      historyIndex = Math.max(0, Math.min(history.length, historyIndex + (event.key === "ArrowUp" ? -1 : 1)));
      input.value = historyIndex === history.length ? draft : history[historyIndex];
      input.setSelectionRange(input.value.length, input.value.length);
    } else if (event.key === "Tab" && !event.shiftKey && input.value.trim()) {
      const matches = completions.filter((command) => command.toLowerCase().startsWith(input.value.trim().toLowerCase()));
      if (matches.length) {
        event.preventDefault();
        if (matches.length === 1) input.value = `${matches[0]} `;
        else write(`Completions: ${matches.join("  ")}`, "hint");
      }
    }
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    setWindowState("open");
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setWindowState("open");
    }
  });
  launcher.addEventListener("click", () => {
    if (minimizedExpanded) {
      setWindowState("open");
      showTerminal();
    } else restoreFromShortcut();
  });
  shortcut.addEventListener("dblclick", restoreFromShortcut);
  shortcut.addEventListener("click", (event) => {
    if (event.detail === 0 || event.pointerType === "touch" || event.pointerType === "pen" || window.matchMedia("(hover: none)").matches) restoreFromShortcut();
  });
  motion.addEventListener("change", () => {
    if (motion.matches && finishFlight) finishFlight();
  });
  window.addEventListener("resize", updateViewport);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", updateViewport);
    window.visualViewport.addEventListener("scroll", updateViewport);
  }

  welcome();
  updateStatus();
  updateViewport();
  background.hidden = false;
  setBackgroundInert(true);
  miniForm.hidden = false;
  desktop.classList.add("is-interactive");
  desktop.querySelector(".window-controls").hidden = false;
  expand.hidden = false;
}

initWorkbench();
