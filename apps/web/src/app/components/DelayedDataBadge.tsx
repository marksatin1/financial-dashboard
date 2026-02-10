export default function DelayedDataBadge() {
  function getDelayedTime() {
    const now = new Date();
    const delayed = new Date(now.getTime() - 15 * 60 * 1000);
    return delayed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="inline-flex items-center bg-amber-100 text-amber-800 px-4 py-5 rounded-full font-semibold border border-amber-300 font-sans">
      <span className="mr-2">⏳</span>
      <span>Delayed 15m due to API restrictions</span>
    </div>
  )
}