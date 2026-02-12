const STORAGE_KEY = "route_hazards";

export const getAllHazards = () => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
};

export const getHazardsByRoute = (routeId) => {
    const hazards = getAllHazards();
    return hazards.filter(h => h.routeId === routeId);
};

export const addMultipleHazards = ({
    routeId,
    issues,
    severity,
    time_context
}) => {
    const hazards = getAllHazards();

    const newHazards = issues.map(issue => ({
        id: Date.now() + Math.random(),
        routeId,
        issue_type: issue,
        severity,
        time_context,
        timestamp: new Date().toISOString()
    }));

    const updatedHazards = [...hazards, ...newHazards];

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedHazards));
};
