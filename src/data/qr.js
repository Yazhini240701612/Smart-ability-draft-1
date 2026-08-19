export const monthlyQr = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
].map((month) => ({
  id: `${month}-monthly-qr`,
  month,
  targetRoute: `/student/monthly/${month}`,
}));

export const overallQr = {
  id: "overall-calendar-qr",
  targetRoute: "/student/overall",
};

export function qrForMonth(month) {
  return monthlyQr.find((qr) => qr.month === month);
}
