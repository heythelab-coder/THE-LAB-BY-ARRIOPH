/** Date d'ouverture : seule source, la page et la video la lisent ici. */
export const OPENING = "2027-01-13";

export const communityEn = {
  metaTitle: "The 4Lab Community Opens January 13, 2027",
  metaDescription: "An open community for CEOs and directors, hosted by 4Lab. It opens on January 13, 2027. Leave your email to join.",
  title: ["Build in", "good company."],
  body: "An open community for CEOs and directors. Running a company does not have to mean deciding alone.",
  opens: "Opens January 13, 2027",
  days: (n: number) => (n === 1 ? "1 day to go" : `${n} days to go`),
  open: "Open since January 13, 2027",
  email: "Your email",
  submit: "Join the community",
  sending: "Joining…",
  note: "We will only use your email to write to you about the community.",
  done: "Good to have you.",
  doneBody: "One more screen just lit up. We will write to you when the community opens, on January 13, 2027.",
  errors: { email: "Check your email address, something is missing.", other: "Your email was not saved. You can join by writing to" },
};
export type CommunityCopy = typeof communityEn;
