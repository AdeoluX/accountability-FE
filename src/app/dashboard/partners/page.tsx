"use client";

import React, { useState, useEffect } from "react";
import { partnerAPI } from "@/lib/api";
import { Plus, Check, X, Users, Mail } from "lucide-react";

interface Partner {
  _id: string;
  name: string;
  email: string;
}

interface PartnerRequest {
  _id: string;
  user: {
    _id: string;
    name: string;
    email: string;
  };
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
}

export default function PartnersPage() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [requests, setRequests] = useState<PartnerRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddPartner, setShowAddPartner] = useState(false);
  const [newPartnerEmail, setNewPartnerEmail] = useState("");
  // Removed unused search-related state variables

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [partnersResponse, requestsResponse] = await Promise.all([
        partnerAPI.getPartners(),
        partnerAPI.getPartnerRequests(),
      ]);
      setPartners(partnersResponse.data.data);
      setRequests(requestsResponse.data.data);
    } catch (error) {
      console.error("Error fetching partners data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartnerEmail.trim()) return;

    try {
      await partnerAPI.sendPartnerRequest(newPartnerEmail.trim());
      setNewPartnerEmail("");
      setShowAddPartner(false);
      fetchData(); // Refresh data
      alert("Partner request sent successfully!");
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response
              ?.data?.message || "Failed to send partner request"
          : "Failed to send partner request";
      alert(errorMessage);
    }
  };

  const handleRespondToRequest = async (
    requestId: string,
    response: "accepted" | "rejected"
  ) => {
    try {
      await partnerAPI.respondToRequest(requestId, response);
      fetchData(); // Refresh data
      alert(`Request ${response} successfully!`);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response
              ?.data?.message || `Failed to ${response} request`
          : `Failed to ${response} request`;
      alert(errorMessage);
    }
  };

  const handleRemovePartner = async (partnerId: string) => {
    if (window.confirm("Are you sure you want to remove this partner?")) {
      try {
        await partnerAPI.removePartner(partnerId);
        fetchData(); // Refresh data
        alert("Partner removed successfully!");
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error && "response" in error
            ? (error as { response?: { data?: { message?: string } } }).response
                ?.data?.message || "Failed to remove partner"
            : "Failed to remove partner";
        alert(errorMessage);
      }
    }
  };

  // Removed unused handleSearchUsers function

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">
          Accountability Partners
        </h1>
        <button
          onClick={() => setShowAddPartner(!showAddPartner)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Partner
        </button>
      </div>

      {/* Add Partner Form */}
      {showAddPartner && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Add New Partner
          </h3>
          <form onSubmit={handleSendRequest} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Partner Email
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  id="email"
                  value={newPartnerEmail}
                  onChange={(e) => setNewPartnerEmail(e.target.value)}
                  className="block w-full pl-10 py-3 border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors duration-200"
                  placeholder="Enter partner's email address"
                  required
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowAddPartner(false)}
                className="px-6 py-3 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-3 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-colors duration-200"
              >
                Send Request
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Partner Requests */}
      {requests.length > 0 && (
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
              Partner Requests
            </h3>
            <div className="space-y-3">
              {requests.map((request) => (
                <div
                  key={request._id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                >
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center">
                        <Users className="h-5 w-5 text-white" />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-sm font-medium text-gray-900">
                        {request.user.name}
                      </h4>
                      <p className="text-sm text-gray-500">
                        {request.user.email}
                      </p>
                      <p className="text-xs text-gray-400">
                        Requested{" "}
                        {new Date(request.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {request.status === "pending" ? (
                      <>
                        <button
                          onClick={() =>
                            handleRespondToRequest(request._id, "accepted")
                          }
                          className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200"
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Accept
                        </button>
                        <button
                          onClick={() =>
                            handleRespondToRequest(request._id, "rejected")
                          }
                          className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200"
                        >
                          <X className="h-4 w-4 mr-1" />
                          Reject
                        </button>
                      </>
                    ) : (
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          request.status === "accepted"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {request.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Current Partners */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Current Partners ({partners.length})
          </h3>
          {partners.length === 0 ? (
            <div className="text-center py-8">
              <Users className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                No partners yet
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Get started by adding an accountability partner.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {partners.map((partner) => (
                <div
                  key={partner._id}
                  className="relative group bg-white p-6 border border-gray-200 rounded-lg hover:border-gray-300"
                >
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center">
                        <Users className="h-5 w-5 text-white" />
                      </div>
                    </div>
                    <div className="ml-4 flex-1">
                      <h4 className="text-sm font-medium text-gray-900">
                        {partner.name}
                      </h4>
                      <p className="text-sm text-gray-500">{partner.email}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={() => handleRemovePartner(partner._id)}
                      className="text-sm text-red-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
