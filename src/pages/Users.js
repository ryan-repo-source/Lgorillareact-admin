import React, { useEffect, useState, useRef } from 'react';
import api from '../helpers/api'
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

const Users = () => {
    const navigate = useNavigate();
    const tableRef = useRef();
    const tableName = "quotesTable";
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const response = await api.get(`/user/auth/user/role/1`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
          const formattedData = response.data.data.map((el, key) => [
                          el.id,
                         
                          `${el.first_name} ${el.last_name}`,
                          el.email,
                          el.id,
                        ]);
            console.log(response);
            setUsers(formattedData);
        } catch (error) {
            console.error("Error fetching users:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const deleteUser = async (id) => {
        if (window.confirm('Are you sure to delete this user?')) {
            try {
                await api.delete(`/user/auth/del-user/${id}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
                });
                fetchUsers();
            } catch (error) {
                console.error("Error deleting user:", error);
            }
        }
    };

    useEffect(() => {
        if (users.length > 0) {
            const table = $(`#${tableName}`).DataTable({
                data: users,
                columns: [
                    { title: "No#" },
                    { title: "Name" },
                    { title: "Email" },
                    {
                        title: "Actions",
                        render: (data, type, row) => `
                            <span class="btn btn-outline-secondary btn-sm edit" data-edit-id="${row[3]}">
                                <i class="fas fa-pencil-alt"></i>
                            </span>
                            <span class="btn btn-outline-danger ml-2 btn-sm trash" data-delete-id="${row[3]}">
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
    }, [users]);

    useEffect(() => {
        const interval = setInterval(() => {
            $('[data-edit-id]').off().on('click', function () {
                navigate(`/admin/edituser/${$(this).attr('data-edit-id')}`);
            });

            $('[data-delete-id]').off().on('click', function () {
                deleteUser($(this).attr('data-delete-id'));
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
                        <h4 className="mb-sm-0 font-size-18">User Management</h4>
                          {/*   <div className="page-title-right">
                            <Link className="btn btn-primary waves-effect waves-light" to="/admin/addUser">Add New</Link>
                        </div> */}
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
                        <p className="mt-3">Loading Users...</p>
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

export default Users;
