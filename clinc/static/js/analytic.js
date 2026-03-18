/**
 * analytics.js - Pure JavaScript for Analytics Dashboard
 * No Django template tags - data comes from HTML data attributes
 */

document.addEventListener('DOMContentLoaded', function() {
    'use strict';
    
    // ============================================
    // 1. GET DATA FROM HTML DATA ATTRIBUTES
    // ============================================
    const dataContainer = document.getElementById('analytics-data');
    
    if (!dataContainer) {
        console.error('Analytics data container not found!');
        return;
    }
    
    // Get clinic verification data
    const verifiedCount = parseInt(dataContainer.getAttribute('data-verified') || '0', 10);
    const pendingCount = parseInt(dataContainer.getAttribute('data-pending') || '0', 10);
    
    // Get monthly registration data
    const monthlyData = [
        parseInt(dataContainer.getAttribute('data-monthly-0') || '12', 10),
        parseInt(dataContainer.getAttribute('data-monthly-1') || '18', 10),
        parseInt(dataContainer.getAttribute('data-monthly-2') || '15', 10),
        parseInt(dataContainer.getAttribute('data-monthly-3') || '22', 10),
        parseInt(dataContainer.getAttribute('data-monthly-4') || '19', 10),
        parseInt(dataContainer.getAttribute('data-monthly-5') || '25', 10)
    ];
    
    console.log('Analytics data loaded:', { verifiedCount, pendingCount, monthlyData });

    // ============================================
    // 2. PIE CHART - Verified vs Pending
    // ============================================
    const pieCanvas = document.getElementById('verificationPieChart');
    
    if (pieCanvas) {
        const pieCtx = pieCanvas.getContext('2d');
        
        // Only create chart if there's data, otherwise show empty state
        if (verifiedCount > 0 || pendingCount > 0) {
            new Chart(pieCtx, {
                type: 'pie',
                data: {
                    labels: ['Verified Clinics', 'Pending Approval'],
                    datasets: [{
                        data: [verifiedCount, pendingCount],
                        backgroundColor: [
                            '#10b981',  // Green for verified
                            '#f59e0b'   // Yellow for pending
                        ],
                        borderColor: '#ffffff',
                        borderWidth: 3,
                        hoverOffset: 10
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                font: {
                                    family: 'Inter',
                                    size: 12,
                                    weight: '500'
                                },
                                padding: 20,
                                usePointStyle: true,
                                pointStyle: 'circle'
                            }
                        },
                        tooltip: {
                            backgroundColor: '#0f172a',
                            titleFont: {
                                family: 'Inter',
                                size: 14,
                                weight: '600'
                            },
                            bodyFont: {
                                family: 'Inter',
                                size: 13
                            },
                            padding: 12,
                            cornerRadius: 8,
                            callbacks: {
                                label: function(context) {
                                    const label = context.label || '';
                                    const value = context.raw || 0;
                                    const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                    const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                                    return `${label}: ${value} (${percentage}%)`;
                                }
                            }
                        }
                    }
                }
            });
        } else {
            // Empty state for pie chart
            pieCtx.font = '14px Inter';
            pieCtx.fillStyle = '#64748b';
            pieCtx.textAlign = 'center';
            pieCtx.fillText('No data available', pieCtx.canvas.width / 2, pieCtx.canvas.height / 2);
        }
    } else {
        console.warn('Pie chart canvas not found');
    }

    // ============================================
    // 3. BAR CHART - Monthly Registrations
    // ============================================
    const barCanvas = document.getElementById('monthlyRegistrationsChart');
    
    if (barCanvas) {
        const barCtx = barCanvas.getContext('2d');
        
        const barChartData = {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'New Registrations',
                data: monthlyData,
                backgroundColor: '#2563eb',
                borderRadius: 8,
                barPercentage: 0.6,
                categoryPercentage: 0.8
            }]
        };

        new Chart(barCtx, {
            type: 'bar',
            data: barChartData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: '#0f172a',
                        titleFont: {
                            family: 'Inter',
                            size: 14,
                            weight: '600'
                        },
                        bodyFont: {
                            family: 'Inter',
                            size: 13
                        },
                        padding: 12,
                        cornerRadius: 8
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: '#e2e8f0',
                            drawBorder: false
                        },
                        ticks: {
                            font: {
                                family: 'Inter',
                                size: 12
                            },
                            stepSize: 5,
                            callback: function(value) {
                                return value;
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            font: {
                                family: 'Inter',
                                size: 12,
                                weight: '500'
                            }
                        }
                    }
                }
            }
        });
    } else {
        console.warn('Bar chart canvas not found');
    }
});