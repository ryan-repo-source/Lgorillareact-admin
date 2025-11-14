import React, { useEffect, useState, useRef } from 'react';
import api from '../helpers/api';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import "datatables.net-dt/css/jquery.dataTables.min.css";
import "datatables.net-buttons-dt/css/buttons.dataTables.min.css";
import $ from 'jquery';
import "datatables.net";
import "datatables.net-buttons/js/dataTables.buttons";
import "datatables.net-buttons/js/buttons.html5";
import "datatables.net-buttons/js/buttons.print";
import jszip from "jszip";

window.JSZip = jszip;

const Affiliates = () => {
    const navigate = useNavigate();
    const tableRef = useRef();
    const tableName = "affiliatesTable";
    const [affiliates, setAffiliates] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchAffiliates();
    }, []);

    const fetchAffiliates = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/stats/analytics/affiliates', {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            const formattedData = response.data.affiliates.map((el, key) => [
                key + 1,
                el.fullName,
                el.email,
                el.paidCommission || 'N/A',
                el.unpaidCommission || 'N/A',
                el.referralCode,
                `$${el.totalCommission}`,
                el.status,
                el._id
            ]);
            setAffiliates(formattedData);
        } catch (error) {
            console.error("Error fetching affiliates:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const deleteAffiliate = async (id) => {
        if (window.confirm('Are you sure to delete this affiliate?')) {
            try {
                await api.delete(`/stats/analytics/affiliates/${id}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
                });
                fetchAffiliates();
            } catch (error) {
                console.error("Error deleting affiliate:", error);
            }
        }
    };

    useEffect(() => {
        if (affiliates.length > 0) {
            const table = $(`#${tableName}`).DataTable({
                data: affiliates,
                columns: [
                    { title: "No#" },
                    { title: "Name" },
                    { title: "Email" },
                    { title: "Paid Commission" },
                    { title: "UnPaid Commission" },
                    { title: "Referral Code" },
                    { title: "Commission" },
                    { title: "Status" },
                    {
                        title: "Actions",
                        render: (data, type, row) => `
                            <span class="btn btn-outline-secondary btn-sm edit" data-edit-id="${row[8]}">
                                <i class="fas fa-pencil-alt"></i>
                            </span>
                            <span class="btn btn-outline-danger ml-2 btn-sm trash" data-delete-id="${row[8]}">
                                <i class="fas fa-trash-alt"></i>
                            </span>
                        `
                    },
                ],
                destroy: true,
                searching: true,
                dom: 'Bfrtip',
                buttons: ['copy', 'csv', 'excel', 'pdf', 'print'],
            });

            return () => table.destroy();
        }
    }, [affiliates]);

    useEffect(() => {
        const interval = setInterval(() => {
            $('[data-edit-id]').off().on('click', function () {
                navigate(`/admin/edit-affiliate/${$(this).attr('data-edit-id')}`);
            });

            $('[data-delete-id]').off().on('click', function () {
                deleteAffiliate($(this).attr('data-delete-id'));
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [navigate]);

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
                        <h4 className="mb-sm-0 font-size-18">Affiliates</h4>
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {isLoading ? (
                    <motion.div
                        key="loading"
                        className="text-center my-5"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <div className="spinner-border text-primary" role="status" />
                        <p className="mt-3">Loading Affiliates...</p>
                    </motion.div>
                ) : (
                    <motion.div
                        key="table"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                    >
                        <div className="row">
                            <div className="col-12">
                                <div className="card">
                                    <div className="card-body">
                                        <div className="table-responsive">
                                            <table className="table table-bordered" width="100%" id={tableName} ref={tableRef}></table>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Affiliates;