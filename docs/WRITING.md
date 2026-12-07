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
- Credentials or default passwords, API keys, tokens, private keys, certificate bodies.
- Account IDs, IAM account numbers, serial numbers, tenant host names (`<id>.us-west-1.fortisoc.forticloud.com`),
  e-mail addresses, people's names other than the product's own UI defaults.
- IP addresses outside the documentation ranges 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 (and 10.x/192.168.x
  only when generic and not tied to a real lab), internal host names (fortilab, fndn, tec.myfortinet, svl-*).
- Use placeholders: `<your-account-id>`, `<tenant>.<region>.fortisoc.forticloud.com`, `<agent-name>`.

## Screenshots
- Open every picture you keep and check it against the list above. A picture with sensitive data is either masked
  (solid box over the region, drawn with Pillow) or dropped. If dropped, the step text must still stand on its own.
