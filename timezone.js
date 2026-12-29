/* Eastern work dates with optional Philippine display. */
(function (global) {
  "use strict";
  const MANILA = "Asia/Manila", EASTERN = "America/New_York";
  const KEY = "buddyhub-display-timezone:" + (global.location ? new URL("./", global.location.href).pathname : "/");
  const normalize = zone => zone === MANILA ? MANILA : EASTERN;
  function load() {
    try { return normalize(global.localStorage.getItem(KEY)); } catch { return EASTERN; }
  }
  function save(zone) {
    zone = normalize(zone);
    try { global.localStorage.setItem(KEY, zone); } catch {}
    return zone;
  }
  function abbreviation(value, zone) {
    zone = normalize(zone);
    if (zone === MANILA) return "PHT";
    return new Intl.DateTimeFormat("en-US", {timeZone:zone,timeZoneName:"short"}).formatToParts(new Date(value)).find(p=>p.type==="timeZoneName").value;
  }
  function timestamp(value, zone) {
    if (!value || !Number.isFinite(+new Date(value))) return "—";
    zone = normalize(zone);
    return new Intl.DateTimeFormat("en-US", {timeZone:zone,month:"short",day:"numeric",hour:"numeric",minute:"2-digit",hour12:true}).format(new Date(value))+" "+abbreviation(value,zone);
  }
  function clock(value, zone) {
    return new Intl.DateTimeFormat("en-GB", {timeZone:normalize(zone),hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).format(new Date(value));
  }
  function fullDate(value, zone) {
    return new Intl.DateTimeFormat("en-US",{timeZone:normalize(zone),weekday:"short",month:"short",day:"numeric",year:"numeric"}).format(new Date(value));
  }
  function shift(shift, zone) {
    if (!shift || shift.kind === "off" || shift.kind === "leave" || !shift.date || !shift.start || !shift.end) return "—";
    const [start,end]=global.BuddyCore.shiftSpan(shift);
    const a=new Date(start),b=new Date(end);
    return timestamp(a,zone)+" – "+timestamp(b,zone);
  }
  global.BuddyTimeZone = {MANILA,EASTERN,normalize,load,save,abbreviation,timestamp,clock,fullDate,shift};
})(globalThis);
