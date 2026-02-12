const ISSUE_WEIGHTS = {
    poor_lighting: 1.6,
    deserted_area: 1.8,
    potholes: 1.2,
    road_damage: 1.3,
    unsafe_area: 2.0,
    harassment: 2.5,
    low_police_presence: 1.7,
    no_ev_station: 1.1,
    no_petrol_pump: 1.1
};

const TIME_MULTIPLIERS = {
    night: {
        poor_lighting: 1.5,
        deserted_area: 1.4,
        harassment: 1.6,
        unsafe_area: 1.4
    },
    day: {}
};

export const calculateRouteRisk = (hazards, currentTime) => {
    let risk = 0;

    hazards.forEach(h => {

        if (
            h.time_context &&
            h.time_context !== "any" &&
            h.time_context !== currentTime
        ) return;

        const baseWeight = ISSUE_WEIGHTS[h.issue_type] || 1;

        const timeMultiplier =
            TIME_MULTIPLIERS[currentTime]?.[h.issue_type] || 1;

        risk += h.severity * baseWeight * timeMultiplier;
    });

    return Math.round(risk);
};

