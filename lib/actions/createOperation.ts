"use server";

import { operationRepository, companyRepository } from "../config";
import { Operation } from "../models/operation";
import { revalidatePath } from "next/cache";

export type CreateOperationResult = {
  success: boolean;
  error?: string;
  operation?: Operation;
};

export async function createOperation(formData: FormData): Promise<CreateOperationResult> {
  try {
    const commercialName = formData.get("commercialName") as string;
    const companyId = Number(formData.get("companyId"));
    const deliveryDate = new Date(formData.get("deliveryDate") as string);
    const address = formData.get("address") as string;
    const totalLots = Number(formData.get("totalLots"));
    const totalArea = Number(formData.get("totalArea"));
    const estimatedCost = Number(formData.get("estimatedCost"));

    if (commercialName.length > 24) {
      return {
        success: false,
        error: "Le nom d'une opération ne doit pas dépasser 24 caractères"
      };
    }

    try {
      await companyRepository.readCompanyById(companyId);
    } catch {
      return {
        success: false,
        error: "La société rattachée n'existe pas"
      };
    }
    const existingOperations = await operationRepository.readOperations();
    const newDeliveryDate = new Date(deliveryDate);

    const hasDuplicateName = existingOperations.some(op => {
      if (op.commercialName !== commercialName) return false;
      const existingDelivery = new Date(op.deliveryDate);
      const yearsDifference = Math.abs(
        existingDelivery.getFullYear() - newDeliveryDate.getFullYear()
      );
      return yearsDifference <= 10;
    });

    if (hasDuplicateName) {
      return {
        success: false,
        error: "Une opération portant le même nom existe déjà"
      };
    }

    const newOperation: Operation = {
      id: 0,
      commercialName,
      companyId,
      deliveryDate,
      address,
      availableLots: totalLots,
      reservedLots: 0,
      totalArea,
      estimatedCost,
      picture: `op_${existingOperations.length + 1}.jpg`
    };

    const createdOperation = await operationRepository.createOperation(newOperation);

    try {
      if (typeof window === 'undefined') {
        revalidatePath("/");
        revalidatePath("/new");
      }
    } catch (revalidateError) {
      console.warn("Could not revalidate paths (may be in test environment):", revalidateError);
    }

    return {
      success: true,
      operation: createdOperation
    };

  } catch (error) {
    console.error("Error creating operation:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Une erreur est survenue"
    };
  }
}