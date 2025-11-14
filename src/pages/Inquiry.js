import React, { useEffect, useState, useRef } from 'react';
import api from '../helpers/api'
import "datatables.net-dt/css/jquery.dataTables.min.css";
import "datatables.net-buttons-dt/css/buttons.dataTables.min.css";
import $ from 'jquery';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

import "datatables.net";
import "datatables.net-buttons/js/dataTables.buttons";
import "datatables.net-buttons/js/buttons.html5";
import "datatables.net-buttons/js/buttons.print";
import jszip from "jszip";
import pdfmake from "pdfmake";

window.JSZip = jszip;

const Inquiry = () => {
    const [inquiries, setInquiries] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();
    const tableRef = useRef();
    const tableName = "quotesTable";

    useEffect(() => {
        fetchInquiries();
    }, []);

    useEffect(() => {
        if (inquiries.length > 0) {
            const table = $(`#${tableName}`).DataTable({
                data: inquiries,
                columns: [
                    { title: "ID#" },
                    { title: "Name" },
                    { title: "Email" },
                    { title: "Date" },
                    { 
                        title: "Action",
                        render: function (data, type, row) {
                            return `
                                <span class="btn btn-outline-secondary btn-sm edit" data-edit-id="${row[4]}">
                                    <i class="fas fa-eye"></i>
                                </span>
                                <span class="btn btn-outline-danger ml-2 btn-sm trash" data-delete-id="${row[4]}">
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
    }, [inquiries]);

    const fetchInquiries = async () => {
        try {
            const response = await api.get(`/contact/all`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                },
            });

            const formattedData = response.data.data.map((inquiry, index) => ([
                index + 1,
                inquiry.name,
                inquiry.email,
                formatDate(inquiry.created_at), // MySQL uses created_at
                inquiry.id, // Using numeric ID
            ]));

            setInquiries(formattedData);
            setIsLoading(false);
        } catch (error) {
            console.error("Error fetching inquiries:", error);
            setIsLoading(false);
        }
    };

    const deleteInquiry = async (id) => {
        if (window.confirm('Are you sure you want to delete this inquiry?')) {
            try {
                await api.delete(`/contact/${id}`, {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                    },
                });
                fetchInquiries();
            } catch (error) {
                console.error("Error deleting inquiry:", error);
            }
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleString();
    };

    useEffect(() => {
        const interval = setInterval(() => {
            $('[data-edit-id]').off().on('click', function () {
                navigate(`/admin/view-inq/${$(this).attr('data-edit-id')}`);
            });

            $('[data-delete-id]').off().on('click', function () {
                deleteInquiry($(this).attr('data-delete-id'));
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [navigate]);

    if (isLoading) {
        return <div className='Loading'>Loading...</div>;
    }

    return (
        <motion.div
            className="container-fluid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Content Inquiries</h4>
                    </div>
                </div>
            </div>

            {inquiries.length === 0 ? (
                <div className="row">
                    <div className="col-12 text-center">
                        <div className="alert alert-warning" role="alert">
                            <strong>Nothing found</strong> - No inquiries available at the moment.
                        </div>
                    </div>
                </div>
            ) : (
                <div className="row">
                    <div className="col-12">
                        <div className="card">
                            <div className="card-body">
                                <div className="table-responsive">
                                    <table
                                        className="table table-bordered"
                                        width="100%"
                                        id={tableName}
                                        ref={tableRef}
                                    ></table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </motion.div>
    );
};

export default Inquiry;
