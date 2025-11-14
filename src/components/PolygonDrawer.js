import React, { useRef, useEffect, useState } from 'react';

const PolygonDrawer = ({ imageUrl, onSave, onClose, existingPolygon = null }) => {
    const canvasRef = useRef(null);
    const [points, setPoints] = useState(existingPolygon ? JSON.parse(existingPolygon) : []);
    const [isDrawing, setIsDrawing] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        img.onload = () => {
            // Calculate canvas size maintaining aspect ratio
            const maxWidth = 600;
            const maxHeight = 400;
            let { width, height } = img;
            
            if (width > maxWidth) {
                height = (height * maxWidth) / width;
                width = maxWidth;
            }
            if (height > maxHeight) {
                width = (width * maxHeight) / height;
                height = maxHeight;
            }
            
            canvas.width = width;
            canvas.height = height;
            setCanvasSize({ width, height });
            
            ctx.drawImage(img, 0, 0, width, height);
            setImageLoaded(true);
            
            // Draw existing polygon if any
            if (points.length > 0) {
                drawPolygon(ctx, points);
            }
        };
        
        img.src = imageUrl;
    }, [imageUrl, points]);

    const drawPolygon = (ctx, polygonPoints) => {
        if (polygonPoints.length < 2) return;
        
        ctx.strokeStyle = '#ff0000';
        ctx.fillStyle = 'rgba(255, 0, 0, 0.2)';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.moveTo(polygonPoints[0].x, polygonPoints[0].y);
        
        for (let i = 1; i < polygonPoints.length; i++) {
            ctx.lineTo(polygonPoints[i].x, polygonPoints[i].y);
        }
        
        if (polygonPoints.length > 2) {
            ctx.closePath();
            ctx.fill();
        }
        ctx.stroke();
        
        // Draw points
        polygonPoints.forEach((point, index) => {
            ctx.fillStyle = '#ff0000';
            ctx.beginPath();
            ctx.arc(point.x, point.y, 4, 0, 2 * Math.PI);
            ctx.fill();
            
            // Draw point number
            ctx.fillStyle = '#ffffff';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(index + 1, point.x, point.y + 4);
        });
    };

    const handleCanvasClick = (e) => {
        if (!imageLoaded) return;
        
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        
        // Calculate the scale factor between displayed canvas and actual canvas
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        
        // Get click coordinates relative to canvas and scale them
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;
        
        const newPoints = [...points, { x, y }];
        setPoints(newPoints);
        
        // Redraw
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const img = new Image();
        img.onload = () => {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            drawPolygon(ctx, newPoints);
        };
        img.src = imageUrl;
    };

    const handleClear = () => {
        setPoints([]);
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const img = new Image();
        img.onload = () => {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        };
        img.src = imageUrl;
    };

    const handleSave = () => {
        if (points.length < 3) {
            alert('Please draw at least 3 points to create a polygon');
            return;
        }
        onSave(JSON.stringify(points));
    };

    return (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-lg">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Draw Polygon Shape</h5>
                        <button type="button" className="btn-close" onClick={onClose}></button>
                    </div>
                    <div className="modal-body text-center">
                        <p className="text-muted mb-3">
                            Click on the image to create polygon points. You need at least 3 points to create a polygon.
                        </p>
                        <div className="border rounded p-2 d-inline-block">
                            <canvas
                                ref={canvasRef}
                                onClick={handleCanvasClick}
                                style={{ cursor: 'crosshair', maxWidth: '100%' }}
                            />
                        </div>
                        <div className="mt-3">
                            <small className="text-muted">
                                Points: {points.length} | {points.length >= 3 ? 'Ready to save' : `Need ${3 - points.length} more points`}
                            </small>
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={handleClear}>
                            Clear All
                        </button>
                        <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button 
                            type="button" 
                            className="btn btn-primary" 
                            onClick={handleSave}
                            disabled={points.length < 3}
                        >
                            Save Polygon
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PolygonDrawer;