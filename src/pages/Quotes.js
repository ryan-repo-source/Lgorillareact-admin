import React, { useEffect, useState, useRef } from 'react';
import api from '../helpers/api'
import "datatables.net-dt/css/jquery.dataTables.min.css";
import "datatables.net-buttons-dt/css/buttons.dataTables.min.css";
import $ from 'jquery';
import { useNavigate } from 'react-router-dom';

import "datatables.net";
import "datatables.net-buttons/js/dataTables.buttons";
import "datatables.net-buttons/js/buttons.html5";
import "datatables.net-buttons/js/buttons.print";
import jszip from "jszip";
import pdfmake from "pdfmake";

window.JSZip = jszip;

const Quotes = () => {
    const [quotes, setQuotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deleteQuoteId, setDeleteQuoteId] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();
    const tableRef = useRef();
    const tableName = "quotesTable";

    useEffect(() => {
        fetchQuotes();
    }, []);

    useEffect(() => {
        if (quotes.length > 0) {
            const table = $(`#${tableName}`).DataTable({
                data: quotes,
                columns: [
                    { title: "ID#" },
                    { title: "Name" },
                    { title: "Phone" },
                    { title: "Selected Quote" },
                    { title: "Date" },
                    { 
                        title: "Action",
                        render: function (data, type, row) {
                            return `
                                <span class="btn btn-outline-secondary btn-sm edit" data-edit-id="${row[5]}">
                                    <i class="fas fa-eye"></i>
                                </span>
                                <span class="btn btn-outline-danger ml-2 btn-sm trash" data-delete-id="${row[5]}">
                                    <i class="fas fa-trash-alt"></i>
                                </span>
                            `;
                        }
                    },
                ],
                destroy: true,
                searching: true,
                dom: 'Bfrtip',
                buttons: [
                    'copy', 
                    'csv', 
                    'excel', 
                    'pdf', 
                    'print'
                ]
            });

            return () => {
                table.destroy();
            };
        }
    }, [quotes]);

    const fetchQuotes = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/quotes/get`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                },
            });

            const formattedData = response.data.map((quote, index) => ([
                index + 1,
                quote.name,
                quote.phone,
                quote.selectedQuote,
                formatDate(quote.createdAt),
                quote._id, // Store the ID for action buttons
            ]));

            setQuotes(formattedData);
        } catch (error) {
            console.error("Error fetching quotes:", error);
        } finally {
            setLoading(false);
        }
    };

    const deleteQuote = async () => {
        if (!deleteQuoteId) return;

        try {
            await api.delete(`/quotes/delete/${deleteQuoteId}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                },
            });
            fetchQuotes();
            closeModal();
        } catch (error) {
            console.error("Error deleting quote:", error);
        } finally {
            setDeleteQuoteId(null);
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleString();
    };

    const handleDeleteClick = (id) => {
        setDeleteQuoteId(id);
        setShowModal(true); // Show the modal when delete is clicked
    };

    const closeModal = () => {
        setShowModal(false);
    };

    useEffect(() => {
        const interval = setInterval(() => {
            $('[data-edit-id]').off().on('click', function () {
                navigate(`/admin/view-quote/${$(this).attr('data-edit-id')}`);
            });

            $('[data-delete-id]').off().on('click', function () {
                handleDeleteClick($(this).attr('data-delete-id'));
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [navigate]);

    if (loading) {
        return <div className="Loading">Loading...</div>;
    }

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Quotes Management</h4>
                    </div>
                </div>
            </div>

            <div className="row">
                <div className="col-12">
                    <div className="card">
                        <div className="card-body">
                            {quotes.length === 0 ? (
                                <div className="alert alert-warning" role="alert">
                                    <strong>Nothing found</strong> - No Quotes available at the moment.
                                    </div>
                            ) : (
                                <div className="table-responsive bnt-22">
                                    <table
                                        className="table table-bordered"
                                        width="100%"
                                        id={tableName}
                                        ref={tableRef}
                                        style={{ opacity: loading ? 0 : 1, transition: 'opacity 0.4s ease-out' }}
                                    ></table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Custom Modal for Confirm Deletion */}
            {showModal && (
                <div className="custom-modal">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">Confirm Deletion</h5>
                            <button type="button" className="btn-close" onClick={closeModal}></button>
                        </div>
                        <div className="modal-body">
                            Are you sure you want to delete this quote?
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" onClick={closeModal}>
                                Cancel
                            </button>
                            <button 
                                type="button" 
                                className="btn btn-danger" 
                                onClick={deleteQuote}
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Quotes;
