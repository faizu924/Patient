const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatDisplayDate(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const dayNum = String(d.getDate()).padStart(2, '0');
  const month = MONTHS[d.getMonth()];
  const year = d.getFullYear();
  const day = DAYS[d.getDay()];
  return {
    date: `${dayNum} ${month}, ${year}`,
    day,
    label: `${dayNum} ${month}, ${year} (${day})`,
  };
}

export function getUpcomingDateOptions() {
  return [0, 1, 2, 3, 5].map((offset) => formatDisplayDate(offset));
}
