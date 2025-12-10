"use server";

import { companyRepository } from "../config";
import { Company } from "../models/company";

export async function listCompanies(): Promise<Company[]> {
  try {
    return await companyRepository.readCompanies();
  } catch (error) {
    console.error("Error listing companies:", error);
    return [];
  }
}