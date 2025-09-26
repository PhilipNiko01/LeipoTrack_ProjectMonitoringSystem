import React, { useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import { useGetCalendarTasksQuery } from '../redux/slices/api/taskApiSlice';
import { Loading } from '../components';

// Simple Modal component
const Modal = ({ isOpen, onClose, title, startDate, endDate, stage }) => {
    if (!isOpen) return null; // Don't render if not open

    // Style based on task stage
    const stageClasses = {
        todo: "bg-blue-600",
        "in progress": "bg-yellow-600",
        completed: "bg-green-600",
    };

    return (
        <div className="modal">
            <div className="modal-content">
                <span className="close" onClick={onClose}>&times;</span>
                <h2>{title}</h2>
                <p>Start Date: {startDate}</p>
                <p>End Date: {endDate}</p>
                <div className={`status ${stageClasses[stage] || ''} text-white`}>
                    Stage: {stage}
                </div>
            </div>
        </div>
    );
};

const Calendar = () => {
    const { data, error, isLoading } = useGetCalendarTasksQuery();
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [hoveredEvent, setHoveredEvent] = useState(null); // State to store hovered event details

    // Check for loading state
    if (isLoading) {
        return <Loading />;
    }

    // Check for errors
    if (error) {
        return <div>Error fetching tasks</div>;
    }


    const stageColors = {
        todo: "#1E90FF",          // Blue for To-Do
        "in progress": "#FFD700", // Yellow for In Progress
        completed: "#32CD32"      // Green for Completed
    };

    // Convert tasks into FullCalendar event format
    const events = data.tasks.map(task => ({
        id: task._id,
        title: task.title,
        start: new Date(task.date).toISOString().split('T')[0], // Use only start date
        stage: task.stage, // Include stage in event data
        backgroundColor: stageColors[task.stage] || "#D3D3D3", // Set color based on stage, with default
        borderColor: stageColors[task.stage] || "#D3D3D3"
    }));

    // Function to handle event click
    const handleEventClick = (info) => {
        const task = data.tasks.find(t => t._id === info.event.id);
        if (task) {
            const startDate = new Date(task.date).toLocaleDateString(); // Format start date
            const endDate = new Date(task.endDate).toLocaleDateString(); // Format end date
            setSelectedEvent({
                title: task.title,
                startDate,
                endDate,
                stage: task.stage, // Pass the stage to the modal
            });
            setModalOpen(true); // Open the modal
        }
    };

    // Function to handle hover over an event
    const handleEventMouseEnter = (info) => {
        const task = data.tasks.find(t => t._id === info.event.id);
        if (task) {
            const startDate = new Date(task.date).toLocaleDateString();
            const endDate = new Date(task.endDate).toLocaleDateString();
            setHoveredEvent({
                title: task.title,
                startDate,
                endDate,
                stage: task.stage,
                x: info.jsEvent.clientX,
                y: info.jsEvent.clientY,
            });
        }
    };

    // Function to handle mouse leave on an event
    const handleEventMouseLeave = () => {
        setHoveredEvent(null); // Hide tooltip on mouse leave
    };

    const closeModal = () => {
        setModalOpen(false); // Close the modal
    };

    return (
        <div className="relative">
            <FullCalendar
                plugins={[dayGridPlugin]}
                initialView="dayGridMonth"
                events={events} // Use the formatted events
                headerToolbar={{
                    left: 'prev,next today',
                    center: 'title',
                    right: 'dayGridMonth',
                }}
                eventClick={handleEventClick} // Set click handler
                eventMouseEnter={handleEventMouseEnter} // Set hover handler
                eventMouseLeave={handleEventMouseLeave} // Set mouse leave handler
            />

            {/* Tooltip for hovered event */}
            {hoveredEvent && (
                <div
                    className="absolute bg-white border border-gray-300 p-3 rounded shadow-lg"
                    style={{
                        top: hoveredEvent.y + 20, // Offset slightly from cursor
                        left: hoveredEvent.x + 20, // Offset slightly from cursor
                        transform: 'translate(-50%, -50%)', // Center the tooltip relative to cursor
                        pointerEvents: 'none', // Tooltip should not interfere with mouse events
                        zIndex: 9999, // High z-index to ensure it appears above other elements
                    }}
                >
                    <h3 className="font-semibold">{hoveredEvent.title}</h3>
                    <p>Start Date: {hoveredEvent.startDate}</p>
                    <p>End Date: {hoveredEvent.endDate}</p>
                    <div className={`text-white px-2 py-1 rounded ${{
                        todo: "bg-blue-600",
                        "in progress": "bg-yellow-600",
                        completed: "bg-green-600",
                    }[hoveredEvent.stage] || ''}`}>
                        Stage: {hoveredEvent.stage}
                    </div>
                </div>
            )}

            {/* Modal for event details */}
            <Modal
                isOpen={modalOpen}
                onClose={closeModal}
                title={selectedEvent?.title}
                startDate={selectedEvent?.startDate}
                endDate={selectedEvent?.endDate}
                stage={selectedEvent?.stage} // Pass the stage to modal
            />
        </div>
    );
};

export default Calendar;
