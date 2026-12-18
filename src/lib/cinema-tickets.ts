// These fictional sources each supply a screening day in their own format.
const counter = { show_day: "3 Apr 2026" };
const app = { starts_on: "2026-04-03" };
const kiosk = { screening_date: "03/04/2026" };

function kioskDate(order: string) {
  const [first, second, year] = kiosk.screening_date.split("/");
  if (order === "day") return [year, second, first].join("-");
  if (order === "month") return [year, first, second].join("-");
  return null;
}

const displayDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

export function sortTickets(order = "unknown") {
  const [day, month, year] = counter.show_day.split(" ");
  const monthIndex = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec"
    .split(" ")
    .indexOf(month);
  const tickets = [
    {
      source: "Counter",
      raw: counter.show_day,
      show_date: new Date(Date.UTC(Number(year), monthIndex, Number(day)))
        .toISOString()
        .slice(0, 10),
    },
    { source: "App", raw: app.starts_on, show_date: app.starts_on },
    { source: "Kiosk", raw: kiosk.screening_date, show_date: kioskDate(order) },
  ];
  return tickets.map((ticket) => ({
    ...ticket,
    result: ticket.show_date
      ? displayDate.format(new Date(ticket.show_date))
      : "Review",
  }));
}
