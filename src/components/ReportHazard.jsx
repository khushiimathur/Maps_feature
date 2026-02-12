import React, { useState } from "react";
import { addMultipleHazards } from "../services/hazardService";

const ISSUE_OPTIONS = [
    "poor_lighting",
    "deserted_area",
    "unsafe_area",
    "harassment",
    "low_police_presence",
    "potholes",
    "road_damage",
    "no_ev_station",
    "no_petrol_pump"
];

const ISSUE_LABELS = {
    poor_lighting: "Poor Lighting",
    deserted_area: "Deserted Road",
    unsafe_area: "Unsafe Area",
    harassment: "Harassment Reports",
    low_police_presence: "Low Police Presence",
    potholes: "Potholes",
    road_damage: "Road Damage",
    no_ev_station: "No EV Charging Nearby",
    no_petrol_pump: "No Petrol Pump Nearby"
};

const ReportHazard = ({ routeId, onReported, onClose }) => {
    const [selectedIssues, setSelectedIssues] = useState({});
    const [timeContext, setTimeContext] = useState("any");
    const [submitting, setSubmitting] = useState(false);

    const toggleIssue = (issue) => {
        setSelectedIssues(prev => {
            const updated = { ...prev };

            if (updated[issue]) {
                delete updated[issue];
            } else {
                updated[issue] = 2; // default severity
            }

            return updated;
        });
    };

    const changeSeverity = (issue, value) => {
        setSelectedIssues(prev => ({
            ...prev,
            [issue]: Number(value)
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const issues = Object.keys(selectedIssues);

        if (issues.length === 0) {
            alert("Select at least one issue.");
            return;
        }

        setSubmitting(true);

        issues.forEach(issue => {
            addMultipleHazards({
                routeId,
                issues: [issue],
                severity: selectedIssues[issue],
                time_context: timeContext
            });
        });

        setSelectedIssues({});
        setTimeContext("any");
        setSubmitting(false);

        onReported(); // closes modal from parent
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="modal-content"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="modal-header">
                    <h3>Report Route Issue</h3>
                    <button className="modal-close" onClick={onClose}>
                        ✕
                    </button>
                </div>

                <form className="hazard-form" onSubmit={handleSubmit}>

                    <div className="hazard-list">
                        {ISSUE_OPTIONS.map(issue => (
                            <div key={issue} className="hazard-item">
                                <label className="hazard-label">
                                    <input
                                        type="checkbox"
                                        checked={!!selectedIssues[issue]}
                                        onChange={() => toggleIssue(issue)}
                                    />
                                    <span>{ISSUE_LABELS[issue]}</span>
                                </label>

                                {selectedIssues[issue] && (
                                    <select
                                        className="hazard-severity"
                                        value={selectedIssues[issue]}
                                        onChange={(e) =>
                                            changeSeverity(issue, e.target.value)
                                        }
                                    >
                                        <option value={1}>Low (1)</option>
                                        <option value={2}>Medium (2)</option>
                                        <option value={3}>High (3)</option>
                                    </select>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="hazard-footer">
                        <select
                            className="hazard-time"
                            value={timeContext}
                            onChange={e => setTimeContext(e.target.value)}
                        >
                            <option value="any">Any Time</option>
                            <option value="day">Day</option>
                            <option value="night">Night</option>
                        </select>

                        <button
                            type="submit"
                            className="hazard-submit"
                            disabled={submitting}
                        >
                            {submitting ? "Submitting..." : "Submit Report"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default ReportHazard;
