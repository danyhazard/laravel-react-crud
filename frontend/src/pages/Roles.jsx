import { useState, useEffect, useCallback } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { getRoles, createRole, updateRole, deleteRole, assignRolePermissions } from "../services/roles";
import { getPermissions, createPermission, updatePermission, deletePermission } from "../services/permissions";
import LoadingSpinner, { SkeletonTable } from "../components/LoadingSpinner";
import Modal, { ConfirmModal } from "../components/Modal";
import Input, { Textarea } from "../components/Input";
import { useAuth } from "../context/AuthContext";

export default function Roles() {
  const [activeTab, setActiveTab] = useState("roles");
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notification, setNotification] = useState(null);
  const { refreshUser, user } = useAuth();

  // Permission check helpers
  const hasPermission = (permission) => {
    if (!user?.permissions) return false;
    return user.permissions.some((p) => p === permission);
  };

  const canManageUsers = hasPermission("users.manage");
  const canCreateRoles = hasPermission("roles.create");
  const canEditRoles = hasPermission("roles.update");
  const canDeleteRoles = hasPermission("roles.delete");
  const canCreatePermissions = hasPermission("permissions.create");
  const canEditPermissions = hasPermission("permissions.edit");
  const canDeletePermissions = hasPermission("permissions.delete");

  // Modal states
  const [modalType, setModalType] = useState(null); // 'create', 'edit', 'permissions', 'delete'
  const [selectedItem, setSelectedItem] = useState(null);
  const [formData, setFormData] = useState({ name: "", description: "" });
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [rolesRes, permissionsRes] = await Promise.all([
        getRoles(),
        getPermissions(),
      ]);
      setRoles(rolesRes.data);
      setPermissions(permissionsRes.data);
    } catch {
      showNotification("Failed to load data", "error");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const openCreateModal = (type) => {
    setActiveTab(type);
    setFormData({ name: "", description: "" });
    setSelectedPermissions([]);
    setFormErrors({});
    setModalType("create");
  };

  const openEditModal = (type, item) => {
    setActiveTab(type);
    setSelectedItem(item);
    setFormData({ name: item.name, description: item.description || "" });
    setSelectedPermissions(item.permissions?.map((p) => p.id) || []);
    setFormErrors({});
    setModalType("edit");
  };

  const openPermissionsModal = (role) => {
    setSelectedItem(role);
    setSelectedPermissions(role.permissions?.map((p) => p.id) || []);
    setModalType("permissions");
  };

  const openDeleteModal = (type, item) => {
    setActiveTab(type);
    setSelectedItem(item);
    setModalType("delete");
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedItem(null);
    setFormErrors({});
    setSelectedPermissions([]);
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = "Name is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handlePermissionToggle = (permissionId) => {
    setSelectedPermissions((prev) =>
      prev.includes(permissionId)
        ? prev.filter((id) => id !== permissionId)
        : [...prev, permissionId]
    );
  };

const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      if (modalType === "create") {
        const data = {
          ...formData,
          permissions: selectedPermissions,
        };
        if (activeTab === "roles") {
          const { data: newRole } = await createRole(data);
          setRoles((prev) => [...prev, newRole]);
          await refreshUser(); // Refresh user permissions from server
          showNotification("Role created successfully");
        } else {
          const { data: newPermission } = await createPermission(formData);
          setPermissions((prev) => [...prev, newPermission]);
          showNotification("Permission created successfully");
        }
      } else if (modalType === "edit" && selectedItem) {
        const data = {
          ...formData,
          permissions: selectedPermissions,
        };
        if (activeTab === "roles") {
          const { data: updatedRole } = await updateRole(selectedItem.id, data);
          setRoles((prev) => prev.map((r) => (r.id === selectedItem.id ? updatedRole : r)));
          await refreshUser(); // Refresh user permissions from server
          showNotification("Role updated successfully");
        } else {
          const { data: updatedPermission } = await updatePermission(selectedItem.id, formData);
          setPermissions((prev) => prev.map((p) => (p.id === selectedItem.id ? updatedPermission : p)));
          showNotification("Permission updated successfully");
        }
      }
      closeModal();
    } catch (error) {
      showNotification(error.response?.data?.message || "Operation failed", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

const handlePermissionsSubmit = async () => {
    if (!selectedItem) return;

    setIsSubmitting(true);
    try {
      const { data } = await assignRolePermissions(selectedItem.id, selectedPermissions);
      setRoles((prev) => prev.map((r) => (r.id === selectedItem.id ? data : r)));
      await refreshUser(); // Refresh user permissions from server
      showNotification("Permissions updated successfully");
      closeModal();
    } catch (error) {
      showNotification(error.response?.data?.message || "Failed to update permissions", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedItem) return;

    setIsSubmitting(true);
    try {
      if (activeTab === "roles") {
        await deleteRole(selectedItem.id);
        setRoles((prev) => prev.filter((r) => r.id !== selectedItem.id));
        showNotification("Role deleted successfully");
      } else {
        await deletePermission(selectedItem.id);
        setPermissions((prev) => prev.filter((p) => p.id !== selectedItem.id));
        showNotification("Permission deleted successfully");
      }
      closeModal();
    } catch (error) {
      showNotification(error.response?.data?.message || "Delete failed", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const TabButton = ({ id, label, icon }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all duration-200 ${
        activeTab === id
          ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200"
          : "text-gray-600 hover:bg-gray-100"
      }`}
    >
      {icon}
      {label}
    </button>
  );

  const PermissionBadge = ({ permission, onToggle, isSelected, showToggle }) => (
    <label
      className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all ${
        isSelected
          ? "bg-indigo-100 border-2 border-indigo-500"
          : "bg-gray-50 border-2 border-transparent hover:bg-gray-100"
      }`}
    >
      <input
        type="checkbox"
        checked={isSelected}
        onChange={() => onToggle && onToggle(permission.id)}
        className="sr-only"
        disabled={!showToggle}
      />
      <span className={`w-4 h-4 rounded border flex items-center justify-center ${
        isSelected ? "bg-indigo-500 border-indigo-500" : "border-gray-300"
      }`}>
        {isSelected && (
          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        )}
      </span>
      <span className="text-sm">
        <span className="font-medium text-gray-800">{permission.name}</span>
        {permission.description && (
          <span className="text-gray-500 ml-1">- {permission.description}</span>
        )}
      </span>
    </label>
  );

  return (
    <DashboardLayout>
      {/* Notification */}
      {notification && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-fade-in ${
            notification.type === "success" ? "bg-emerald-500 text-white" : "bg-red-500 text-white"
          }`}
        >
          {notification.type === "success" ? (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          )}
          {notification.message}
        </div>
      )}

<div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Role & Permission Management</h1>
        <p className="text-gray-500 mt-1">
          Manage roles and permissions for your system
          {canManageUsers && <span className="ml-2 text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">Full Access</span>}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <TabButton
          id="roles"
          label="Roles"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          }
        />
        <TabButton
          id="permissions"
          label="Permissions"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          }
        />
      </div>

{/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold text-gray-800 capitalize">{activeTab}</h2>
        {((activeTab === "roles" && canCreateRoles) || (activeTab === "permissions" && canCreatePermissions)) && (
          <button
            onClick={() => openCreateModal(activeTab)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-all duration-200"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add {activeTab === "roles" ? "Role" : "Permission"}
          </button>
        )}
      </div>

      {/* Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {isLoading ? (
          <div className="p-6">
            <SkeletonTable rows={5} columns={activeTab === "roles" ? 4 : 3} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    ID
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  {activeTab === "roles" && (
                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Permissions
                    </th>
                  )}
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="text-right px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(activeTab === "roles" ? roles : permissions).map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4 text-sm text-gray-500">#{item.id}</td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-semibold text-gray-800">{item.name}</span>
                    </td>
                    {activeTab === "roles" && (
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {item.permissions?.slice(0, 3).map((p) => (
                            <span key={p.id} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-700">
                              {p.name}
                            </span>
                          ))}
                          {item.permissions?.length > 3 && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
                              +{item.permissions.length - 3} more
                            </span>
                          )}
                          {(!item.permissions || item.permissions.length === 0) && (
                            <span className="text-xs text-gray-400">No permissions</span>
                          )}
                        </div>
                      </td>
                    )}
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-500">{item.description || "-"}</span>
                    </td>
<td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {activeTab === "roles" && (
                          <>
                            {canEditRoles && (
                              <button
                                onClick={() => openPermissionsModal(item)}
                                className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                title="Manage Permissions"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                              </button>
                            )}
                            {canEditRoles && (
                              <button
                                onClick={() => openEditModal(activeTab, item)}
                                className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                title="Edit"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                </svg>
                              </button>
                            )}
                            {canDeleteRoles && (
                              <button
                                onClick={() => openDeleteModal(activeTab, item)}
                                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            )}
                          </>
                        )}
                        {activeTab === "permissions" && (
                          <>
                            {canEditPermissions && (
                              <button
                                onClick={() => openEditModal(activeTab, item)}
                                className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                title="Edit"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                </svg>
                              </button>
                            )}
                            {canDeletePermissions && (
                              <button
                                onClick={() => openDeleteModal(activeTab, item)}
                                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(activeTab === "roles" ? roles : permissions).length === 0 && (
              <div className="p-12 text-center">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No {activeTab}</h3>
                <p className="mt-1 text-sm text-gray-500">Get started by creating a new {activeTab.slice(0, -1)}.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modalType === "create" || modalType === "edit"}
        onClose={closeModal}
        title={modalType === "create" ? `Add New ${activeTab === "roles" ? "Role" : "Permission"}` : `Edit ${activeTab === "roles" ? "Role" : "Permission"}`}
        size={modalType === "edit" && activeTab === "roles" ? "2xl" : "md"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Name"
            name="name"
            placeholder="Enter name"
            value={formData.name}
            onChange={handleChange}
            error={formErrors.name}
          />
          <Textarea
            label="Description"
            name="description"
            placeholder="Enter description (optional)"
            value={formData.description}
            onChange={handleChange}
            rows={3}
          />

          {/* Permission selector for roles */}
          {activeTab === "roles" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Permissions
              </label>
              {permissions.length === 0 ? (
                <p className="text-sm text-gray-500">No permissions available. Create permissions first.</p>
              ) : (
                <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-lg p-3 space-y-2">
                  {permissions.map((permission) => (
                    <PermissionBadge
                      key={permission.id}
                      permission={permission}
                      isSelected={selectedPermissions.includes(permission.id)}
                      onToggle={handlePermissionToggle}
                      showToggle={true}
                    />
                  ))}
                </div>
              )}
              <p className="mt-1 text-xs text-gray-500">
                {selectedPermissions.length} permission(s) selected
              </p>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting && <LoadingSpinner size="sm" color="white" />}
              {modalType === "create" ? "Create" : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Permissions Management Modal */}
      <Modal
        isOpen={modalType === "permissions"}
        onClose={closeModal}
        title={`Manage Permissions: ${selectedItem?.name}`}
        size="lg"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Assign Permissions
            </label>
            {permissions.length === 0 ? (
              <p className="text-sm text-gray-500 p-4 bg-gray-50 rounded-lg">No permissions available. Create permissions first.</p>
            ) : (
              <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg p-3 space-y-2">
                {permissions.map((permission) => (
                  <PermissionBadge
                    key={permission.id}
                    permission={permission}
                    isSelected={selectedPermissions.includes(permission.id)}
                    onToggle={handlePermissionToggle}
                    showToggle={true}
                  />
                ))}
              </div>
            )}
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handlePermissionsSubmit}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting && <LoadingSpinner size="sm" color="white" />}
              Save Permissions
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={modalType === "delete"}
        onClose={closeModal}
        onConfirm={handleDelete}
        title={`Delete ${activeTab === "roles" ? "Role" : "Permission"}`}
        message={
          selectedItem
            ? `Are you sure you want to delete "${selectedItem.name}"? This action cannot be undone.`
            : `Are you sure you want to delete this ${activeTab === "roles" ? "role" : "permission"}?`
        }
        confirmText="Delete"
        confirmVariant="danger"
        isLoading={isSubmitting}
      />
    </DashboardLayout>
  );
}
