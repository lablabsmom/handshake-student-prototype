# Handshake student prototype

[Try the live demo](https://student-move-support.helng.chatgpt.site)

When I search for an out-of-state internship, I need to know whether I can afford the move. A reimbursement might cover the trip while leaving me responsible for the first month’s rent. I chose to make those benefits searchable separately because hourly pay alone can’t answer that question.

![Job search with relocation assistance and housing stipend selected](Student-Jobs.jpg)

## 1. What it does and how to run it

Download the repository, extract it, and open `index.html` in a browser. The demo uses HTML, CSS, and vanilla JavaScript. No build step, account, or API key is required. To run the optional tests with Node.js 18 or newer, use `node test.cjs`.

- **Jobs** — Select **Relocation assistance** and **Housing stipend**. Eight of the 18 fictional listings offer both. Choose **Internship** and set a $35 minimum hourly rate under **All filters** to narrow the list to three. Open the Austin role to compare the reimbursement cap and monthly stipend. Clear the filters to try remote, part-time or contract work.
- **Events** — Sort by when an event happens or when it was posted. Filter by date range or format, expand an event and select **Register**. Use **Add to calendar** to download an iCalendar file or open a prefilled Google, Outlook or Yahoo event. Apple and Proton use the file import option. The **Registered** filter brings back your signups.
- **Inbox** — Send a sample reply, switch to **Recruiter** and react with an emoji. Switch back to **Student** to see the read time and reaction. Each person can change or remove their own reaction.
- **AI preference** — Summaries start off. Turn them on to see simulated examples in job and event details. All search, sorting, messaging and calendar features work with AI off.

![Calendar options after registering](Calendar-Menu.jpg)

![Student view with read receipts and reactions](Handshake-Inbox.jpg)

## 2. How I worked with AI

I chose the student problems and described the changes I wanted. I used ChatGPT Codex to implement the interface, write sample data, generate tests, exercise the demo in a browser and prepare documentation.

My rules for the agent were to use fictional people and conversations, keep the project independent of Handshake accounts, and make the code easy to run and inspect. I wanted each feature to have a click-through example.

**One output I changed.** The first version opened with both moving benefits selected. That made the feature easy to spot, but it hid every remote job when remote roles were added. The revised version starts with all jobs visible and highlights the two benefit filters so students can find them.

## 3. One engineering decision

I kept the two benefits in separate numeric fields in `v3-jobs.js`. A positive value qualifies, zero means unavailable, and a missing amount means the employer did not disclose it. The filter preview and the results list call the same matching function. That keeps the count consistent and prevents missing information from appearing as a confirmed benefit.

The calendar export code lives in `calendar.js`. The download and provider links use the same start and end times. Each exported event has a stable identifier, and long lines are folded by UTF-8 byte length.

## 4. Assumptions and limits

- This is an independent student concept with fictional listings, people, benefits and events. Jobs, Events and Inbox are interactive. Other sidebar items show the surrounding layout.
- Employers would provide structured benefit data. In the demo, moving expenses require receipts and housing stipends last three months.
- The eight sample events last one hour each in January and February 2027, using Eastern Standard Time. The export uses UTC for iCalendar, Google and Outlook, and device-local time for Yahoo. Check the time before saving if your calendar and device use different zones.
- Registration is local to this browser. Hosts receive nothing. Saving a calendar copy requires a separate action, and canceling a registration does not delete that copy.
- Saved job IDs, registered event IDs and the AI preference use browser storage when available. Messages reset on refresh. Switching roles simulates opening a thread. No AI service processes student content.
