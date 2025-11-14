import React, { useEffect, useState, useRef } from 'react';
import api from '../helpers/api';
import { useNavigate } from 'react-router-dom';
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

const Members = () => {
    const navigate = useNavigate();
    const tableRef = useRef();
    const tableName = "quotesTable";
    const [members, setMembers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchMembers();
    }, []);

    const fetchMembers = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/stats/analytics/members', {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            const formattedData = response.data.members.map((el, key) => [
                key + 1,
                el.name,
                el.email,
                el.phone || 'N/A',
                el.appliedCoupon || 'N/A',
                el.referredBy || 'Neutral',
                el._id
            ]);

            setMembers(formattedData);
        } catch (error) {
            console.error("Error fetching members:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const deleteMember = async (id) => {
        if (window.confirm('Are you sure to delete this member?')) {
            try {
                await api.delete(`/stats/analytics/members/${id}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
                });
                fetchMembers();
            } catch (error) {
                console.error("Error deleting member:", error);
            }
        }
    };

    useEffect(() => {
        if (members.length > 0) {
            const table = $(`#${tableName}`).DataTable({
                data: members,
                columns: [
                    { title: "No#" },
                    { title: "Name" },
                    { title: "Email" },
                    { title: "Phone" },
                    { title: "Coupon" },
                    { title: "Referred By" },
                    {
                        title: "Actions",
                        render: (data, type, row) => `
                            <span class="btn btn-outline-secondary btn-sm edit" data-edit-id="${row[6]}">
                                <i class="fas fa-pencil-alt"></i>
                            </span>
                            <span class="btn btn-outline-danger ml-2 btn-sm trash" data-delete-id="${row[6]}">
                                <i class="fas fa-trash-alt"></i>
                            </span>`
                    }
                ],
                destroy: true,
                searching: true,
                dom: 'Bfrtip',
                buttons: ['copy', 'csv', 'excel', 'pdf', 'print'],
            });

            return () => table.destroy();
        }
    }, [members]);

    useEffect(() => {
        const interval = setInterval(() => {
            $('[data-edit-id]').off().on('click', function () {
                navigate(`/admin/edit-members/${$(this).attr('data-edit-id')}`);
            });

            $('[data-delete-id]').off().on('click', function () {
                deleteMember($(this).attr('data-delete-id'));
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
                        <h4 className="mb-sm-0 font-size-18">Members</h4>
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
                        <p className="mt-3">Loading Members...</p>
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

export default Members;