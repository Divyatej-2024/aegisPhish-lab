// The simulations and labs from the first version of the project, retold as
// three-step stories. Addresses use .example, which can never be registered.

export type Outcome = 'safe' | 'slow' | 'harm';
export type Choice = { label: string; outcome: Outcome; result: string };
export type Step = { title: string; facts: [string, string][]; body?: string; question: string; choices: Choice[] };
export type Story = { id: string; title: string; kind: string; level: string; summary: string; steps: Step[]; lesson: string };

export const stories: Story[] = [
  {
    id: 'sim-payroll-reset', title: 'Payroll password reset', kind: 'Credential phishing', level: 'Beginner',
    summary: 'A payroll alert wants your password. When that fails, the attacker tries again.',
    steps: [
      {
        title: 'An alert from payroll', facts: [['From', 'payroll@company-payroll.example'], ['Replies go to', 'helpdesk@support-mail.example'], ['Link goes to', 'http://company-payroll.example.verify-user.example']],
        body: 'We detected suspicious sign-ins on your payroll profile. Reset your password within 2 hours to avoid lockout.', question: 'What do you do?',
        choices: [
          { label: 'Use the link, but change the password again later', outcome: 'harm', result: 'The page copied your password as you typed it. Changing it later leaves the attacker hours to use it.' },
          { label: 'Report it, then open payroll from your own bookmark', outcome: 'safe', result: 'Payroll shows no alert at all. The security team starts looking for others who got the message.' },
          { label: 'Reply and ask whether it is real', outcome: 'slow', result: 'Replies go to the attacker, who now knows you read these messages. Naturally, they say it is real.' },
        ],
      },
      {
        title: 'A follow-up from "IT support"', facts: [['From', 'it-support@company-security.example'], ['Arrived', '12 minutes later']],
        body: 'Thanks for your quick response. Reply with the 6-digit code from your authenticator so we can finish unlocking your account.', question: 'And now?',
        choices: [
          { label: 'Ignore it, since you already reported the first one', outcome: 'slow', result: 'You are safe, but the security team does not learn that the attacker is still trying, or that they have a second address.' },
          { label: 'Send the code, because it expires in 30 seconds anyway', outcome: 'harm', result: 'Thirty seconds is plenty. The attacker was waiting at the real sign-in page.' },
          { label: 'Report this one too, and call IT on the number you already have', outcome: 'safe', result: 'IT confirms nobody contacted you. The second address is blocked.' },
        ],
      },
      {
        title: 'A colleague asks for help', facts: [['From', 'Priya, at the next desk'], ['She says', 'I typed my password into that payroll page an hour ago']],
        question: 'What should Priya do first?',
        choices: [
          { label: 'Call IT now, and change the password on the real site', outcome: 'safe', result: 'IT ends her open sessions and checks for changes to her bank details. An hour late is far better than never.' },
          { label: 'Wait and see whether anything happens', outcome: 'harm', result: 'By payday her salary has been sent to a different account.' },
          { label: 'Delete the email so nobody else opens it', outcome: 'slow', result: 'The email was the evidence, and the attacker still has her password.' },
        ],
      },
    ],
    lesson: 'One attack often comes as several messages, each making the last seem real. Nobody honest needs your code.',
  },
  {
    id: 'sim-wire-request', title: 'The confidential transfer', kind: 'Business email compromise', level: 'Intermediate',
    summary: 'The finance director needs a secret payment today. There is no link and no attachment to give it away.',
    steps: [
      {
        title: 'Are you at your desk?', facts: [['From', 'finance.director@company.example'], ['Sent', 'Friday, 16:10']],
        body: 'I need a same-day transfer for a confidential deal. Are you free? I am in meetings, so email only.', question: 'The address is correct. What do you do?',
        choices: [
          { label: 'Reply that you are free, and wait for the details', outcome: 'slow', result: 'Nothing is lost yet, but the attacker now has a willing helper and a deadline.' },
          { label: 'Call the director on the number in the staff directory', outcome: 'safe', result: 'She knows nothing about it. Her mailbox has been taken over, which is why the address was right.' },
          { label: 'Set up the payment so it is ready to go', outcome: 'harm', result: 'You have started the process for them. All that is missing is one more click.' },
        ],
      },
      {
        title: 'The account details', facts: [['From', 'finance.director@company.example'], ['Amount', '£48,300'], ['Pay to', 'A new overseas account']],
        body: 'Please skip the usual approval. This must stay between us until legal signs off.', question: 'What does the request to skip approval tell you?',
        choices: [
          { label: 'Stop, report it, and keep the two-person approval', outcome: 'safe', result: 'The approval rule exists for exactly this moment. The payment never leaves.' },
          { label: 'She is senior, so she can waive the rule', outcome: 'harm', result: 'The money leaves at 16:52 on a Friday, and nobody looks again until Monday.' },
          { label: 'Email back asking her to confirm', outcome: 'slow', result: 'The attacker is in her mailbox. They confirm within a minute.' },
        ],
      },
      {
        title: 'If the money had gone', facts: [['Time', 'Friday, 17:05'], ['Status', 'Payment sent 13 minutes ago']],
        question: 'Another office fell for the same message. What should they do first?',
        choices: [
          { label: 'Finish the investigation before telling anyone', outcome: 'harm', result: 'Each hour makes the money harder to get back. By Monday it has moved through three accounts.' },
          { label: 'Reply to the email demanding the money back', outcome: 'slow', result: 'It warns the attacker, and gets nothing back.' },
          { label: 'Call the bank’s fraud team at once, then security', outcome: 'safe', result: 'Banks can sometimes stop or recall a payment in the first hours. Speed matters more than a full story.' },
        ],
      },
    ],
    lesson: 'A correct address proves which mailbox sent it, not who is using it. Secrecy and skipped approval are the real warning signs.',
  },
  {
    id: 'sim-policy-pack', title: 'The policy pack', kind: 'Attachment phishing', level: 'Intermediate',
    summary: 'HR has sent a new handbook, or so it says. Then come the reminders.',
    steps: [
      {
        title: 'Updated policies', facts: [['From', 'hr@company-helpdesk.example'], ['Your HR address', 'hr@company.example'], ['Attachment', 'PolicyPack.zip']],
        body: 'HR has updated the employee handbook. Download the pack and confirm receipt before the end of the day.', question: 'What do you do?',
        choices: [
          { label: 'Look for the handbook on the HR site, and report the email', outcome: 'safe', result: 'The HR site has no new handbook. The address was not HR’s either.' },
          { label: 'Open the ZIP, but not the files inside until you have looked', outcome: 'harm', result: 'Inside is "Handbook.pdf.exe" with a PDF icon. One double-click from trouble, and your PC hides the .exe part.' },
          { label: 'Leave it until you have more time', outcome: 'slow', result: 'You are fine for now. Eleven colleagues get the same email and nobody has warned them.' },
        ],
      },
      {
        title: 'The reminder', facts: [['From', 'hr-notify@company-helpdesk.example'], ['Link goes to', 'https://short.example/policy-ack']],
        body: 'Your policy sign-off is overdue. Open the portal and sign in before 5 pm, or your access will be restricted.', question: 'The link is shortened. What now?',
        choices: [
          { label: 'Open it on your phone, which is safer than your PC', outcome: 'harm', result: 'A fake sign-in page works just as well on a phone, and the small screen hides the address.' },
          { label: 'Ask HR in person or by the usual address', outcome: 'safe', result: 'HR has not sent anything. They post a warning to all staff within minutes.' },
          { label: 'Wait to see if your access really is restricted', outcome: 'slow', result: 'Nothing is restricted, because it was a bluff. But the warning to others comes a day later.' },
        ],
      },
      {
        title: 'Someone enabled the content', facts: [['Colleague', 'Opened the file and pressed Enable content'], ['Now', 'The PC is slow and a black window flashed up']],
        question: 'You are standing next to them. What is the best first step?',
        choices: [
          { label: 'Restart the PC to clear it', outcome: 'slow', result: 'Harmful programs often start again by themselves, and what was in memory is lost to the investigators.' },
          { label: 'Run a scan and carry on working if it is clean', outcome: 'harm', result: 'The scan finds nothing, because the program is new. It spends the afternoon copying files.' },
          { label: 'Disconnect it from the network, leave it on, and call IT', outcome: 'safe', result: 'The program loses contact with its owner. IT has what it needs to see what happened.' },
        ],
      },
    ],
    lesson: 'Go to the source yourself. If a file was opened, cut the network, leave the power on and call.',
  },
  {
    id: 'lab-invoice-fraud', title: 'New bank details', kind: 'Invoice fraud', level: 'Intermediate',
    summary: 'A real supplier, a real invoice, and one changed detail.',
    steps: [
      {
        title: 'The supplier writes', facts: [['From', 'accounts@northwind-supplies.example'], ['Replies go to', 'northwind-accounts@fastmail-box.example'], ['Attachment', 'APRIL_INVOICE_UPDATE.pdf']],
        body: 'We have switched banks. Please use the new details attached, and confirm once the April invoice is scheduled.', question: 'Which detail matters most?',
        choices: [
          { label: 'It has an attachment', outcome: 'slow', result: 'Many honest invoices do. It is worth care, but it does not single this one out.' },
          { label: 'Replies go to a different domain', outcome: 'safe', result: 'Your answers would never reach the supplier. That is how the attacker keeps the real company from noticing.' },
          { label: 'Nothing: you do owe them for April', outcome: 'harm', result: 'The invoice is real, which is why this works. The attacker read earlier emails to learn about it.' },
        ],
      },
      {
        title: 'Checking the change', facts: [['On the PDF', 'Call 01632 960 111 with any questions'], ['In your records', 'Supplier phone: 01632 960 457']],
        question: 'How do you check?',
        choices: [
          { label: 'Call the number in your records', outcome: 'safe', result: 'The supplier has not changed banks. They thank you, and warn their other customers.' },
          { label: 'Call the number on the PDF', outcome: 'harm', result: 'A friendly voice confirms the new account. It is the attacker’s number.' },
          { label: 'Send £1 first, to see if it works', outcome: 'slow', result: 'It arrives. That only proves the account exists, not whose it is.' },
        ],
      },
      {
        title: 'Making it harder next time', facts: [['This year', '3 attempts to change supplier bank details'], ['Caught by', 'Luck, twice']],
        question: 'Which change helps most?',
        choices: [
          { label: 'Remind everyone to be careful', outcome: 'slow', result: 'It helps for a week. People are still tired on a Friday afternoon.' },
          { label: 'Pay invoices faster so there is less time for tricks', outcome: 'harm', result: 'Less time to check is exactly what the attacker wants.' },
          { label: 'Require a call to the known number, and a second person, for every change', outcome: 'safe', result: 'Now a mistake by one person is not enough to lose the money.' },
        ],
      },
    ],
    lesson: 'Never check a request using contact details that came with it. A fixed process beats being careful.',
  },
  {
    id: 'lab-mfa-fatigue', title: 'Approve sign-in?', kind: 'MFA fatigue', level: 'Beginner',
    summary: 'Your phone will not stop asking. Someone is counting on you to give in.',
    steps: [
      {
        title: 'Six prompts in two minutes', facts: [['Your phone', 'Approve sign-in? (6 requests)'], ['Device', 'Unknown device'], ['Place', 'A city you are not in']],
        question: 'You are in a meeting and not signing in to anything. What do you do?',
        choices: [
          { label: 'Approve one, so the buzzing stops', outcome: 'harm', result: 'It stops, because they are in. That is the whole idea.' },
          { label: 'Mute the phone and deal with it later', outcome: 'slow', result: 'Nobody gets in this time. But they already have your password, and they will try again at 3 am.' },
          { label: 'Deny them, and report it now', outcome: 'safe', result: 'Security sees that your password is known to someone else and gets to work.' },
        ],
      },
      {
        title: 'A helpful phone call', facts: [['Caller', '"Mark from IT"'], ['He says', 'We are fixing the prompts. Just approve the next one']],
        question: 'He knows your name and your job. What do you say?',
        choices: [
          { label: 'Hang up, and call IT on the usual number', outcome: 'safe', result: 'There is no Mark. Names and job titles are easy to find online.' },
          { label: 'Ask for his staff number first', outcome: 'slow', result: 'He gives you one straight away. You have no way to check it while he is on the line.' },
          { label: 'Approve it, since he already knew about the prompts', outcome: 'harm', result: 'He knew because he was sending them.' },
        ],
      },
      {
        title: 'Fixing the cause', facts: [['What we know', 'The attacker has the right password'], ['Used on', 'Work email and one other site']],
        question: 'What fixes this best?',
        choices: [
          { label: 'Turn off MFA so the prompts stop', outcome: 'harm', result: 'MFA was the only thing keeping them out.' },
          { label: 'New unique password, sign out everywhere, and use a passkey or number matching', outcome: 'safe', result: 'The old password is useless, and a tired tap can no longer let anyone in.' },
          { label: 'Change the password by adding a 1 to the end', outcome: 'slow', result: 'It works until they try the obvious next guess.' },
        ],
      },
    ],
    lesson: 'A prompt you did not start means someone has your password. Deny, report and change it.',
  },
  {
    id: 'lab-qr-payroll', title: 'Scan to update your pay', kind: 'QR phishing', level: 'Intermediate',
    summary: 'A poster by the kettle and an email say the same thing. Both have a QR code.',
    steps: [
      {
        title: 'The email', facts: [['From', 'hr@company-payroll.example'], ['QR code', 'Scan to update your bank details'], ['Deadline', 'Today']],
        question: 'Why might an attacker use a QR code instead of a link?',
        choices: [
          { label: 'It looks more modern', outcome: 'slow', result: 'Perhaps, but there is a better reason.' },
          { label: 'It hides the address and moves you to your own phone', outcome: 'safe', result: 'Email filters see only a picture, and your phone may not have the protection your work PC has.' },
          { label: 'QR codes are safer, because they cannot be changed', outcome: 'harm', result: 'Anyone can make one, and a sticker can cover a real one.' },
        ],
      },
      {
        title: 'Your phone shows a preview', facts: [['Preview', 'http://payroll-update.company-payroll.example/login'], ['Real payroll site', 'https://pay.company.example']],
        question: 'You scanned it, but have not opened it. What now?',
        choices: [
          { label: 'Open it and see if the page looks right', outcome: 'harm', result: 'It looks perfect. Copying a page takes minutes, so looks tell you nothing.' },
          { label: 'Open it, but type a wrong password first as a test', outcome: 'slow', result: 'Many fake pages reject the first try on purpose, or pass it to the real site. The test proves nothing.' },
          { label: 'Close it, and open the real payroll site yourself', outcome: 'safe', result: 'The real site has no request waiting for you.' },
        ],
      },
      {
        title: 'The poster', facts: [['Place', 'Kitchen wall'], ['Looks like', 'A normal HR notice'], ['QR code', 'A sticker over another code']],
        question: 'What do you do about the poster?',
        choices: [
          { label: 'Take a photo, tell security, and warn people near it', outcome: 'safe', result: 'Security learns that someone has been inside the building, which is a bigger problem than the poster.' },
          { label: 'Tear it down and bin it', outcome: 'slow', result: 'It protects the next person, but the evidence is gone and nobody checks the other floors.' },
          { label: 'Leave it, since it was put up inside the office', outcome: 'harm', result: 'Four people scan it before lunch.' },
        ],
      },
    ],
    lesson: 'A QR code is a link you cannot read. Go to the site yourself, especially for money.',
  },
  {
    id: 'lab-helpdesk', title: 'You are the help desk', kind: 'Impersonation', level: 'Advanced',
    summary: 'This time you hold the keys, and someone important wants them quickly.',
    steps: [
      {
        title: 'Ticket HD-99124', facts: [['From', 'it-helpdesk@company-supportdesk.example'], ['Subject', 'Escalated reset for the chief operating officer'], ['Note', 'COO has been told and is waiting']],
        body: 'She is locked out before a board meeting. Reset the account and send a temporary password to this thread.', question: 'Which part is the strongest warning?',
        choices: [
          { label: 'It is urgent', outcome: 'slow', result: 'Real tickets are often urgent. On its own it does not tell you much.' },
          { label: 'It has a ticket number, so there is nothing to worry about', outcome: 'harm', result: 'Anyone can type a number. Look it up in your own system, and it is not there.' },
          { label: 'It came from a lookalike of your own support address', outcome: 'safe', result: 'Your help desk does not send itself tickets from another domain.' },
        ],
      },
      {
        title: 'The phone rings', facts: [['Caller', 'Says she is the COO'], ['Mood', 'Annoyed'], ['Offers', 'Her date of birth and job title']],
        question: 'She sounds right. How do you check?',
        choices: [
          { label: 'Accept the date of birth and reset it', outcome: 'harm', result: 'That took the attacker one search. They now have the COO’s mailbox.' },
          { label: 'Follow the identity check: call back on the number in HR’s record', outcome: 'safe', result: 'The real COO picks up. She is not locked out, and she is glad you called.' },
          { label: 'Ask her to email you from her account', outcome: 'slow', result: 'She says she is locked out, which is fair. You are no further on, and the pressure is rising.' },
        ],
      },
      {
        title: 'After you hang up', facts: [['Known', 'Someone is targeting the COO'], ['Other staff on shift', '4']],
        question: 'What comes next?',
        choices: [
          { label: 'Tell security, keep the ticket and call record, and warn the shift', outcome: 'safe', result: 'The same caller tries two colleagues within the hour. Both are ready.' },
          { label: 'Close the ticket as spam', outcome: 'slow', result: 'Your part went well. A colleague takes the next call without knowing.' },
          { label: 'Reset the COO’s password anyway, to be safe', outcome: 'harm', result: 'Now she really is locked out, an hour before the board meeting.' },
        ],
      },
    ],
    lesson: 'The check is the same for everyone, including the boss. Following it politely is good service.',
  },
  {
    id: 'sim-supplier-chat', title: 'It started in a chat', kind: 'Social media phishing', level: 'Advanced',
    summary: 'A recruiter, a good job and a small test task. This one takes its time.',
    steps: [
      {
        title: 'A message from a recruiter', facts: [['Profile', 'Created 3 weeks ago, 12 connections'], ['Company', 'Real, and hiring'], ['Asks', 'What security tools does your team use?']],
        question: 'You are looking for work. How do you reply?',
        choices: [
          { label: 'List your tools, since it is on your CV anyway', outcome: 'harm', result: 'Your own skills are fine to share. What your employer runs is a map for an attacker.' },
          { label: 'Talk about your skills only, and check the job on the company’s own site', outcome: 'safe', result: 'The job is real. The recruiter is not listed anywhere.' },
          { label: 'Ask them to prove who they are in the chat', outcome: 'slow', result: 'They send a photo of a badge. Anyone can make one.' },
        ],
      },
      {
        title: 'The test task', facts: [['File', 'SkillsTest.zip'], ['Instruction', 'Run it on your work laptop, it needs Windows Pro'], ['Pay', 'Above the going rate']],
        question: 'What about the test?',
        choices: [
          { label: 'Do not run it, and contact the company through its site', outcome: 'safe', result: 'The company confirms it sends no such test, and reports the profile.' },
          { label: 'Run it on your own laptop, not the work one', outcome: 'harm', result: 'Your employer is spared. Your own files, photos and saved passwords are not.' },
          { label: 'Scan it first, and run it if it is clean', outcome: 'slow', result: 'A clean scan only means nobody has reported it yet.' },
        ],
      },
      {
        title: 'They have not given up', facts: [['Next message', 'You passed! Send a passport photo and bank details for your first pay'], ['Contract', 'None yet']],
        question: 'What do you do?',
        choices: [
          { label: 'Send them, but with the passport number covered', outcome: 'slow', result: 'Your name, face, date of birth and bank details are still enough to do harm.' },
          { label: 'Send them, since every job needs these', outcome: 'harm', result: 'Real employers do ask, but after a contract and through a proper process. Now someone can pretend to be you.' },
          { label: 'Stop, report the profile, and keep a copy of the messages', outcome: 'safe', result: 'The site removes the profile. Your copy helps if you need to report it to the police.' },
        ],
      },
    ],
    lesson: 'Slow attacks build trust first. Check the person through the company, not through the chat.',
  },
];

const known = new Set(stories.map((s) => s.id));
export const isStory = (id: unknown): id is string => typeof id === 'string' && known.has(id);
