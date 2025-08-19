import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import {
  Users,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  Download,
  Upload,
  Phone,
  Mail,
  MapPin,
  Calendar,
  X,
  Check,
  FileText,
  User,
  Building,
  UserPlus,
} from "lucide-react";

const Employees: React.FC = () => {
  const { user, getAllUsers, deleteUser, createUser, updateUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [viewEmployee, setViewEmployee] = useState<any>(null);
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [activeTab, setActiveTab] = useState("personal");
  const [mainTab, setMainTab] = useState<"employees" | "applications">(
    "employees"
  );
  const [newEmployee, setNewEmployee] = useState({
    name: "",
    role: "Employee" as const,
    department: "",
    email: "",
    phone: "",
    address: "",
    employmentType: "Regular",
    status: "Pending",
    emergencyContact: {
      name: "",
      relationship: "",
      phone: "",
      address: "",
    },
    resume: null as File | null,
  });

  // Get employees from AuthContext
  const employees = user?.role === "Master Admin" ? getAllUsers() : [];

  const departments = [...new Set(employees.map((emp) => emp.department))];

  // Separate applications from hired employees
  const applications = employees.filter((emp) =>
    ["Pending", "Not Accepted"].includes(emp.status)
  );
  const hiredEmployees = employees.filter(
    (emp) =>
      emp.status === "Active" ||
      emp.status === "Inactive" ||
      emp.status === "On Leave"
  );

  const filteredEmployees = (
    mainTab === "employees" ? hiredEmployees : applications
  ).filter((employee) => {
    const matchesSearch =
      employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment =
      departmentFilter === "all" || employee.department === departmentFilter;
    const matchesStatus =
      statusFilter === "all" || employee.status === statusFilter;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "status-active";
      case "Inactive":
        return "status-inactive";
      case "On Leave":
        return "status-pending";
      default:
        return "status-inactive";
    }
  };

  const handleDelete = async (employeeId: string) => {
    try {
      await deleteUser(employeeId);
      setDeleteConfirm(null);
    } catch (error) {
      console.error("Error deleting employee:", error);
      alert("Failed to delete employee. Please try again.");
    }
  };

  const handleView = (employee: any) => {
    setViewEmployee(employee);
  };

  const handleCreateEmployee = async () => {
    try {
      // Create employee data with all information including status
      const employeeData = {
        name: newEmployee.name,
        role: newEmployee.role,
        department: newEmployee.department,
        email: newEmployee.email,
        phone: newEmployee.phone,
        address: newEmployee.address,
        employmentType: newEmployee.employmentType,
        emergencyContact: newEmployee.emergencyContact,
      };

      const createdEmployee = await createUser(employeeData);

      // Update employee with application status and resume
      const updates: any = {
        status: newEmployee.status,
      };

      if (newEmployee.resume) {
        const resumeUrl = URL.createObjectURL(newEmployee.resume);
        updates.resume = {
          name: newEmployee.resume.name,
          url: resumeUrl,
          uploadDate: new Date().toISOString(),
        };
      }

      await updateUser(createdEmployee.id, updates);

      // Reset form and close modal
      setNewEmployee({
        name: "",
        role: "Employee" as const,
        department: "",
        email: "",
        phone: "",
        address: "",
        employmentType: "Regular",
        status: "Pending",
        emergencyContact: {
          name: "",
          relationship: "",
          phone: "",
          address: "",
        },
        resume: null,
      });
      setShowAddEmployee(false);
      setActiveTab("personal");
    } catch (error) {
      console.error("Error creating employee:", error);
      alert("Failed to create employee. Please try again.");
    }
  };

  const handleUpdateApplicationStatus = async (
    employeeId: string,
    newStatus: string
  ) => {
    try {
      await updateUser(employeeId, {
        status: newStatus === "Hired" ? "Active" : newStatus,
      });
    } catch (error) {
      console.error("Error updating application status:", error);
      alert("Failed to update application status. Please try again.");
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setNewEmployee((prev) => ({ ...prev, resume: file }));
    }
  };

  const handleDownload = (employee: any) => {
    // Check if employee has a resume
    if (employee.resume) {
      // Download resume file
      const link = document.createElement("a");
      link.href = employee.resume.url;
      link.download = employee.resume.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      // Fallback to employee data CSV if no resume
      const employeeData = {
        "Employee ID": employee.employeeId,
        Name: employee.name,
        Role: employee.role,
        Department: employee.department,
        Email: employee.email,
        Phone: employee.phone,
        Address: employee.address,
        "Employment Type": employee.employmentType,
        Status: employee.status,
        "Hire Date": employee.hireDate,
        "Emergency Contact Name": employee.emergencyContact?.name || "N/A",
        "Emergency Contact Relationship":
          employee.emergencyContact?.relationship || "N/A",
        "Emergency Contact Phone": employee.emergencyContact?.phone || "N/A",
        "Emergency Contact Address":
          employee.emergencyContact?.address || "N/A",
      };

      const csvContent = Object.entries(employeeData)
        .map(([key, value]) => `"${key}","${value}"`)
        .join("\n");

      const blob = new Blob([csvContent], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${employee.name.replace(/\s+/g, "_")}_employee_data.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    }
  };

  if (user?.role !== "Master Admin") {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card">
          <div className="card-body text-center py-12">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Access Restricted
            </h3>
            <p className="text-gray-600">
              Only Master Admin can access employee management.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Employee Management
          </h1>
          <p className="text-gray-600">
            Manage employee records and hired staff
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="dashboard-grid mb-8">
        <div className="stat-card">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Hired Employees</p>
              <p className="text-2xl font-bold text-gray-900">
                {hiredEmployees.length}
              </p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <Users className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Active</p>
              <p className="text-2xl font-bold text-gray-900">
                {employees.filter((emp) => emp.status === "Active").length}
              </p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center">
            <div className="p-3 bg-orange-100 rounded-lg">
              <UserPlus className="w-6 h-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Pending Applications</p>
              <p className="text-2xl font-bold text-gray-900">
                {applications.filter((emp) => emp.status === "Pending").length}
              </p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Building className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Departments</p>
              <p className="text-2xl font-bold text-gray-900">
                {departments.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tab Navigation */}
      <div className="card mb-8">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            <button
              onClick={() => setMainTab("employees")}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                mainTab === "employees"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <Users className="w-4 h-4 mr-2" />
              Employees ({hiredEmployees.length})
            </button>
            <button
              onClick={() => setMainTab("applications")}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                mainTab === "applications"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Applications ({applications.length})
            </button>
          </nav>
        </div>

        {/* Filters */}
        <div className="card-body">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder={`Search ${mainTab}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input pl-10"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="form-input"
              >
                <option value="all">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="form-input"
              >
                <option value="all">All Status</option>
                {mainTab === "employees" ? (
                  <>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="On Leave">On Leave</option>
                  </>
                ) : (
                  <>
                    <option value="Pending">Pending</option>
                    <option value="Not Accepted">Not Accepted</option>
                  </>
                )}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Employee Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEmployees.map((employee) => (
          <div
            key={employee.id}
            className="card hover:shadow-lg transition-all duration-200"
          >
            <div className="card-body">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">
                      {employee.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </span>
                  </div>
                  <div className="ml-3">
                    <h3 className="font-semibold text-gray-900">
                      {employee.name}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {employee.employeeId}
                    </p>
                  </div>
                </div>
                <span className={`${getStatusColor(employee.status)} text-xs`}>
                  {employee.status}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-gray-600">
                  <Users className="w-4 h-4 mr-2" />
                  {employee.role}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Users className="w-4 h-4 mr-2" />
                  {employee.department}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Mail className="w-4 h-4 mr-2" />
                  {employee.email}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Phone className="w-4 h-4 mr-2" />
                  {employee.phone}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Calendar className="w-4 h-4 mr-2" />
                  Hired: {new Date(employee.hireDate).toLocaleDateString()}
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleView(employee)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="View Details"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  {mainTab === "employees" && (
                    <button
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDownload(employee)}
                    className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                    title={
                      employee.resume
                        ? "Download Resume"
                        : "Download Employee Data"
                    }
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex space-x-2">
                  {mainTab === "applications" &&
                    employee.status === "Pending" && (
                      <>
                        <button
                          onClick={() =>
                            handleUpdateApplicationStatus(employee.id, "Hired")
                          }
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Hire Applicant"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() =>
                            handleUpdateApplicationStatus(
                              employee.id,
                              "Not Accepted"
                            )
                          }
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Reject Application"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  {deleteConfirm === employee.id ? (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleDelete(employee.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Confirm Delete"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(null)}
                        className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                        title="Cancel"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirm(employee.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredEmployees.length === 0 && (
        <div className="card">
          <div className="card-body text-center py-12">
            {mainTab === "employees" ? (
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            ) : (
              <UserPlus className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            )}
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No {mainTab === "employees" ? "employees" : "applications"} found
            </h3>
            <p className="text-gray-600">
              Try adjusting your search or filter criteria.
            </p>
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      {showAddEmployee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Add New Applicant
                </h2>
                <button
                  onClick={() => {
                    setShowAddEmployee(false);
                    setActiveTab("personal");
                    setNewEmployee({
                      name: "",
                      role: "Employee" as const,
                      department: "",
                      email: "",
                      phone: "",
                      address: "",
                      employmentType: "Regular",
                      status: "Pending",
                      emergencyContact: {
                        name: "",
                        relationship: "",
                        phone: "",
                        address: "",
                      },
                      resume: null,
                    });
                  }}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Tab Navigation */}
              <div className="flex space-x-1 bg-gray-100 rounded-lg p-1 mb-6">
                <button
                  onClick={() => setActiveTab("personal")}
                  className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === "personal"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-gray-600 hover:text-gray-800"
                  }`}
                >
                  <User className="w-4 h-4 mr-2" />
                  Personal Information
                </button>
                <button
                  onClick={() => setActiveTab("employment")}
                  className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === "employment"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-gray-600 hover:text-gray-800"
                  }`}
                >
                  <Building className="w-4 h-4 mr-2" />
                  Employment Details
                </button>
                <button
                  onClick={() => setActiveTab("documents")}
                  className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === "documents"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-gray-600 hover:text-gray-800"
                  }`}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Documents & Status
                </button>
              </div>

              {/* Tab Content */}
              <div className="space-y-6">
                {/* Personal Information Tab */}
                {activeTab === "personal" && (
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="form-label">Full Name *</label>
                      <input
                        type="text"
                        value={newEmployee.name}
                        onChange={(e) =>
                          setNewEmployee((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        className="form-input"
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label">Email *</label>
                      <input
                        type="email"
                        value={newEmployee.email}
                        onChange={(e) =>
                          setNewEmployee((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }))
                        }
                        className="form-input"
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label">Phone *</label>
                      <input
                        type="tel"
                        value={newEmployee.phone}
                        onChange={(e) =>
                          setNewEmployee((prev) => ({
                            ...prev,
                            phone: e.target.value,
                          }))
                        }
                        className="form-input"
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label">Address *</label>
                      <input
                        type="text"
                        value={newEmployee.address}
                        onChange={(e) =>
                          setNewEmployee((prev) => ({
                            ...prev,
                            address: e.target.value,
                          }))
                        }
                        className="form-input"
                        required
                      />
                    </div>
                    <div className="md:col-span-2">
                      <h3 className="text-lg font-medium text-gray-900 mb-4">
                        Emergency Contact
                      </h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="form-label">Contact Name *</label>
                          <input
                            type="text"
                            value={newEmployee.emergencyContact.name}
                            onChange={(e) =>
                              setNewEmployee((prev) => ({
                                ...prev,
                                emergencyContact: {
                                  ...prev.emergencyContact,
                                  name: e.target.value,
                                },
                              }))
                            }
                            className="form-input"
                            required
                          />
                        </div>
                        <div>
                          <label className="form-label">Relationship *</label>
                          <select
                            value={newEmployee.emergencyContact.relationship}
                            onChange={(e) =>
                              setNewEmployee((prev) => ({
                                ...prev,
                                emergencyContact: {
                                  ...prev.emergencyContact,
                                  relationship: e.target.value,
                                },
                              }))
                            }
                            className="form-input"
                            required
                          >
                            <option value="">Select Relationship</option>
                            <option value="Spouse">Spouse</option>
                            <option value="Parent">Parent</option>
                            <option value="Sibling">Sibling</option>
                            <option value="Child">Child</option>
                            <option value="Friend">Friend</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <div>
                          <label className="form-label">Contact Phone *</label>
                          <input
                            type="tel"
                            value={newEmployee.emergencyContact.phone}
                            onChange={(e) =>
                              setNewEmployee((prev) => ({
                                ...prev,
                                emergencyContact: {
                                  ...prev.emergencyContact,
                                  phone: e.target.value,
                                },
                              }))
                            }
                            className="form-input"
                            required
                          />
                        </div>
                        <div>
                          <label className="form-label">
                            Contact Address *
                          </label>
                          <input
                            type="text"
                            value={newEmployee.emergencyContact.address}
                            onChange={(e) =>
                              setNewEmployee((prev) => ({
                                ...prev,
                                emergencyContact: {
                                  ...prev.emergencyContact,
                                  address: e.target.value,
                                },
                              }))
                            }
                            className="form-input"
                            required
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Employment Details Tab */}
                {activeTab === "employment" && (
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="form-label">Role *</label>
                      <select
                        value={newEmployee.role}
                        onChange={(e) =>
                          setNewEmployee((prev) => ({
                            ...prev,
                            role: e.target.value as any,
                          }))
                        }
                        className="form-input"
                        required
                      >
                        <option value="Employee">Employee</option>
                        <option value="Admin">Admin</option>
                        <option value="HR">HR</option>
                        <option value="IT Head">IT Head</option>
                        <option value="Vice President">Vice President</option>
                        <option value="President/CEO">President/CEO</option>
                        <option value="Intern">Intern</option>
                      </select>
                    </div>
                    <div>
                      <label className="form-label">Department *</label>
                      <select
                        value={newEmployee.department}
                        onChange={(e) =>
                          setNewEmployee((prev) => ({
                            ...prev,
                            department: e.target.value,
                          }))
                        }
                        className="form-input"
                        required
                      >
                        <option value="">Select Department</option>
                        <option value="Human Resources">Human Resources</option>
                        <option value="Information Technology">
                          Information Technology
                        </option>
                        <option value="Sales">Sales</option>
                        <option value="Marketing">Marketing</option>
                        <option value="Finance">Finance</option>
                        <option value="Operations">Operations</option>
                        <option value="Executive">Executive</option>
                        <option value="Legal">Legal</option>
                      </select>
                    </div>
                    <div>
                      <label className="form-label">Employment Type *</label>
                      <select
                        value={newEmployee.employmentType}
                        onChange={(e) =>
                          setNewEmployee((prev) => ({
                            ...prev,
                            employmentType: e.target.value,
                          }))
                        }
                        className="form-input"
                        required
                      >
                        <option value="Regular">Regular</option>
                        <option value="Probationary">Probationary</option>
                        <option value="Contractual">Contractual</option>
                        <option value="Part-time">Part-time</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* Documents & Status Tab */}
                {activeTab === "documents" && (
                  <div className="space-y-6">
                    <div>
                      <label className="form-label">Application Status *</label>
                      <select
                        value={newEmployee.status}
                        onChange={(e) =>
                          setNewEmployee((prev) => ({
                            ...prev,
                            status: e.target.value,
                          }))
                        }
                        className="form-input"
                        required
                      >
                        <option value="Pending">Pending Review</option>
                        <option value="Not Accepted">Not Accepted</option>
                      </select>
                      <p className="text-sm text-gray-500 mt-1">
                        New applicants will be added as "Pending Review" by
                        default. You can hire them later from the Applications
                        tab.
                      </p>
                    </div>
                    <div>
                      <label className="form-label">Resume Upload</label>
                      <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                        <div className="space-y-1 text-center">
                          <Upload className="mx-auto h-12 w-12 text-gray-400" />
                          <div className="flex text-sm text-gray-600">
                            <label className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500">
                              <span>Upload a file</span>
                              <input
                                type="file"
                                className="sr-only"
                                accept=".pdf,.doc,.docx"
                                onChange={handleFileUpload}
                              />
                            </label>
                            <p className="pl-1">or drag and drop</p>
                          </div>
                          <p className="text-xs text-gray-500">
                            PDF, DOC, DOCX up to 10MB
                          </p>
                          {newEmployee.resume && (
                            <p className="text-sm text-green-600 mt-2">
                              Selected: {newEmployee.resume.name}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between pt-6 border-t border-gray-200 mt-8">
                <div className="flex space-x-3">
                  {activeTab !== "personal" && (
                    <button
                      onClick={() => {
                        const tabs = ["personal", "employment", "documents"];
                        const currentIndex = tabs.indexOf(activeTab);
                        setActiveTab(tabs[currentIndex - 1]);
                      }}
                      className="btn-secondary"
                    >
                      Previous
                    </button>
                  )}
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setShowAddEmployee(false);
                      setActiveTab("personal");
                    }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  {activeTab !== "documents" ? (
                    <button
                      onClick={() => {
                        const tabs = ["personal", "employment", "documents"];
                        const currentIndex = tabs.indexOf(activeTab);
                        setActiveTab(tabs[currentIndex + 1]);
                      }}
                      className="btn-primary"
                    >
                      Next
                    </button>
                  ) : (
                    <button
                      onClick={handleCreateEmployee}
                      className="btn-primary"
                      disabled={
                        !newEmployee.name ||
                        !newEmployee.email ||
                        !newEmployee.department
                      }
                    >
                      Submit Application
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Employee Modal */}
      {viewEmployee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Employee Details
                </h2>
                <button
                  onClick={() => setViewEmployee(null)}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Personal Information
                    </h3>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-gray-600">
                          Employee ID
                        </label>
                        <p className="text-gray-900">
                          {viewEmployee.employeeId}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">
                          Full Name
                        </label>
                        <p className="text-gray-900">{viewEmployee.name}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">
                          Email
                        </label>
                        <p className="text-gray-900">{viewEmployee.email}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">
                          Phone
                        </label>
                        <p className="text-gray-900">{viewEmployee.phone}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">
                          Address
                        </label>
                        <p className="text-gray-900">{viewEmployee.address}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Employment Information
                    </h3>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-gray-600">
                          Role
                        </label>
                        <p className="text-gray-900">{viewEmployee.role}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">
                          Department
                        </label>
                        <p className="text-gray-900">
                          {viewEmployee.department}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">
                          Employment Type
                        </label>
                        <p className="text-gray-900">
                          {viewEmployee.employmentType}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">
                          Status
                        </label>
                        <p
                          className={`${getStatusColor(
                            viewEmployee.status
                          )} inline-block px-2 py-1 rounded text-xs`}
                        >
                          {viewEmployee.status}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">
                          Hire Date
                        </label>
                        <p className="text-gray-900">
                          {new Date(viewEmployee.hireDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {viewEmployee.emergencyContact && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Emergency Contact
                    </h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="text-sm font-medium text-gray-600">
                          Name
                        </label>
                        <p className="text-gray-900">
                          {viewEmployee.emergencyContact.name}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">
                          Relationship
                        </label>
                        <p className="text-gray-900">
                          {viewEmployee.emergencyContact.relationship}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">
                          Phone
                        </label>
                        <p className="text-gray-900">
                          {viewEmployee.emergencyContact.phone}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">
                          Address
                        </label>
                        <p className="text-gray-900">
                          {viewEmployee.emergencyContact.address}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-6 border-t border-gray-200">
                <button
                  onClick={() => setViewEmployee(null)}
                  className="btn-secondary"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;
