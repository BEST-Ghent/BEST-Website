var API_KEY = 'AIzaSyBmLSsecQmN5wKP2X7x78RfNnsTILc_ETE';
// number of events to display at a time
var numberOfEvents = numberOfEvents ?? 3;
var loadMoreIncrement = loadMoreIncrement ?? 0;
var silent_cutoff = silent_cutoff ?? true;
var hasAvailabilityIndicator = hasAvailabilityIndicator ?? false;
var showEndTime = showEndTime ?? false;
var calendarId = calendarId ?? "";

var calendar = {};

function handleClientLoad() {
    gapi.client.setApiKey(API_KEY)
    gapi.client.load('calendar', 'v3', getCalendar);
}

function getCalendar() {
    const timeMin = new Date().toISOString();
    gapi.client.calendar.events.list({
        'calendarId': calendarId,
        'singleEvents': 'true',
        'timeMin': timeMin, // Gets all events that end after timeMin
        'fields': 'items(description,location,start,end,summary)',
        'orderBy': 'startTime'
    }).then(setCalendar, errorLoading);
}

function setCalendar(feed) {
    calendar = feed;
    loadCalendar(feed);
}

function loadCalendar(feed) {
    const events = feed.result.items || [];
    var html = "<ul style='list-style: none; padding: 0;'>";
    if (silent_cutoff) {
        for (var i = 0; i < Math.min(events.length, numberOfEvents); i++) {
            html += toHTML(events[i]);
        }
    } else {
        for (var i = 0; i < numberOfEvents; i++) {
            if (events[i]) {
                html += toHTML(events[i]);
            } else {
                html += "<p><strong>No more upcoming events!</strong></p>";
                break;
            }
        }
    }
    html += "</ul>"
    document.getElementById("calendarList").innerHTML = html;

    if (hasAvailabilityIndicator) {
        var current = new Date();
        let start = events.length === 0 ? "Future" : getStartTime(events[0]);
        if (start === "Future") {
            document.getElementById("availability").innerHTML = "<p><strong>AVAILABLE</strong></p>";
        }
        else if (start>current) {
            document.getElementById("availability").innerHTML = `<p><strong>AVAILABLE</strong><br>Until: ${dateToTime(start)}</p>`;
        }
        else {
            document.getElementById("availability").innerHTML = "<p><strong>UNAVAILABLE</strong></p>";
        }
    }
}

function dateToDay(date) {
    return date.toLocaleDateString(["en"], { day: "numeric", month: "long"});
}
function dateToHour(date) {
    return date.toLocaleTimeString(["en"], {hour: "2-digit", minute: "2-digit"});
}
function dateToTime(date) {
    return date.toLocaleString(["en"], { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit"});
}

function getStartTime(event) {
    if(event.start.dateTime){
        return new Date(event.start.dateTime);
    }
    return new Date(event.start.date);
}
function getEndTime(event) {
    if (event.end.dateTime){
        return new Date(event.end.dateTime);
    }
    return new Date(event.end.date);
}
function isFullDayEvent(event) {
    if (event.start.dateTime) {
        return false;
    }
    return true;
}

function toHTML(event){
    var fullDay = isFullDayEvent(event);
    var start = getStartTime(event);
    var end = getEndTime(event);
    var html = "<li>";
    html += "<strong>" + event.summary + "</strong><br>";
    if (showEndTime) {
        html += "<p>" + dateToDay(start);
        if(!fullDay) {
            html += "<br>" + dateToHour(start) + " - " + dateToHour(end);
        }
    } else {
        html += "<p>" + (fullDay ? dateToDay(start) : dateToTime(start));
    }
    if(event.location) {
        html += "<br>Location: " + event.location.split(',')[0];
    }
    if (event.description) {
        html += "<br>" + event.description;
    }
    html += "</p></li>";
    return html;
}

function loadMoreEvents() {
    numberOfEvents += loadMoreIncrement;
    loadCalendar(calendar);
}

function errorLoading(err) {
    console.log("Error loading calendar: ", err);
}
