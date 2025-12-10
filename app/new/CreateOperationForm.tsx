"use client";

import { useState, useEffect } from "react";
import { createOperation } from "@/lib/actions/createOperation";
import { listCompanies } from "@/lib/actions/listCompanies";
import { Company } from "@/lib/models/company";
export function CreateOperationForm() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoadingCompanies, setIsLoadingCompanies] = useState(true);
   useEffect(() => {
    async function loadCompanies() {
      try {
        const companiesList = await listCompanies();
        setCompanies(companiesList);
      } catch (err) {
        console.error("Failed to load companies:", err);
        setError("Impossible de charger la liste des entreprises");
      } finally {
        setIsLoadingCompanies(false);
      }
    }
    
    loadCompanies();
  }, []);

  const handleSubmit = async (formData: FormData) => {
    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await createOperation(formData);
  
if (result.success) {
  setSuccess("Nouvelle opération enregistrée");
  const form = document.getElementById("operation-form") as HTMLFormElement;
  form?.reset();
  
 setTimeout(() => {
 //window.location.href = '/';
}, 1500);
} else {
        setError(result.error || "Une erreur est survenue");
      }
    } catch (err) {
      setError("Une erreur inattendue est survenue");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form id="operation-form" action={handleSubmit} className="space-y-6">
      <h2 className="text-2xl font-bold mb-6">Create New Operation</h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="commercialName">
            Commercial Name *
          </label>
          <input
            type="text"
            id="commercialName"
            name="commercialName"
            required
            maxLength={24}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter operation name (max 24 characters)"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="companyId">
            Company ID *
          </label>
          <input
            type="number"
            id="companyId"
            name="companyId"
            required
            min="1"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter company ID"
          />
          <p className="text-xs text-gray-500 mt-1">
            Valid company IDs: 1 (Acme Corp) or 2 (Globex Inc.)
          </p>
        </div>
        {/* <div>
          <label className="block text-sm font-medium mb-1" htmlFor="companyId">
            Company *
          </label>
          {isLoadingCompanies ? (
            <div className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50">
              <span className="text-gray-500">Loading companies...</span>
            </div>
          ) : companies.length === 0 ? (
            <div className="w-full px-3 py-2 border border-red-300 rounded-md bg-red-50">
              <span className="text-red-500">Aucune entreprise disponible</span>
            </div>
          ) : (
            
            <select
              id="companyId"
              name="companyId"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a company</option>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name} (ID: {company.id})
                </option>
              ))}
            </select>
          )}
          <p className="text-xs text-gray-500 mt-1">
            Sélectionnez l'entreprise à laquelle rattacher cette opération
          </p>
        </div> */}

        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="deliveryDate">
            Delivery Date *
          </label>
          <input
            type="date"
            id="deliveryDate"
            name="deliveryDate"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="address">
            Address *
          </label>
          <input
            type="text"
            id="address"
            name="address"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter full address"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="totalLots">
            Number of Lots *
          </label>
          <input
            type="number"
            id="totalLots"
            name="totalLots"
            required
            min="1"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter total number of lots"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="totalArea">
            Total Living Area (m²) *
          </label>
          <input
            type="number"
            id="totalArea"
            name="totalArea"
            required
            min="1"
            step="0.01"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter total area"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="estimatedCost">
            Estimated Cost (€) *
          </label>
          <input
            type="number"
            id="estimatedCost"
            name="estimatedCost"
            required
            min="0"
            step="0.01"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter estimated cost"
          />
        </div>
      </div>
{error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
      
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
          {success}
        </div>
      )}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-black text-white font-medium py-3 px-4 rounded-md hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? "Creating..." : "Create Operation"}
      </button>
    </form>
  );
}