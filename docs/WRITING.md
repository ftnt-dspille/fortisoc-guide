# Writing rules for the FortiSOC Guide

This site is customer-facing. Every page must be safe to publish on the open internet.

## Voice
- Professional product documentation: second person, present tense, short declarative sentences.
- No story or narrative sections, no jokes, no event names (Xperts, workshop, class, instructor, student,
  "raise your hand"), no references to a shared lab, assigned instances or other attendees.
- A guide page runs: what this does and why -> prerequisites (if any) -> numbered steps -> "You are done when"
  (verification) -> optional Troubleshooting table (symptom | cause | fix).
- Describe the customer's own environment ("your FortiSOC tenant", "a FortiGate that sends logs to FortiSOC"),
  not a prepared lab. Where the original relied on replayed lab data, say what data the step needs and how to tell it
  is arriving.

## Formatting (Hugo Relearn)
- Front matter: title, linkTitle (short nav label), weight, quoted description.
- Sentence-case headings. Bold for UI elements the reader clicks or reads (**Settings**, **Save**). Code formatting for
  what the reader types or pastes, file names and commands.
- Notices: {{% notice note %}} / {{% notice warning %}}. Images: ![short description](file.png?height=500px), with a
  descriptive kebab-case file name beside the page.
- No "Continue to the next page" boxes (the theme has next/previous navigation).

## Never publish (text or pictures)
- Credentials, passwords, API keys, tokens, private keys, certificate bodies.
- The real tenant's identity: account ID, IAM account number, tenant serial, tenant host name
  (`<id>.<region>.fortisoc.forticloud.com`), and real people's e-mail addresses and names.
- Internal Fortinet host names and lab infrastructure addresses (fortilab, fndn, tec.myfortinet, svl-*, the pod
  networks).

## Fine to show
Replay and demo data is not sensitive: asset and device names, alert and case details, replayed attacker and victim
IPs, test user names (testuser_1), playbook names, example agent names. Do not mask it; a picture full of black boxes
teaches nothing.

## Screenshots
- Open every picture you keep and check it against the never-publish list. Mask only those items (solid box);
  drop a picture only when they cannot be masked. If dropped, the step text must still stand on its own.
