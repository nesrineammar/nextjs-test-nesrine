import { describe, it, expect, vi, beforeEach } from "vitest";
import { createOperation } from "../lib/actions/createOperation";
import { operationRepository, companyRepository } from "../lib/config";
import { Operation } from "../lib/models/operation";

vi.mock("../lib/config", () => ({
  operationRepository: {
    readOperations: vi.fn(),
    createOperation: vi.fn()
  },
  companyRepository: {
    readCompanyById: vi.fn()
  }
}));

function makeFormData(data: Record<string, any>) {
  const f = new FormData();
  Object.entries(data).forEach(([k, v]) => f.append(k, String(v)));
  return f;
}

describe("createOperation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("devrait créer une opération valide", async () => {
    const formData = makeFormData({
      commercialName: "NouvelleOp",
      companyId: 1,
      deliveryDate: "2025-01-01",
      address: "Rue X",
      totalLots: 10,
      totalArea: 500,
      estimatedCost: 100000
    });

    (companyRepository.readCompanyById as any).mockResolvedValue({
      id: 1,
      name: "Test Company"
    });

    (operationRepository.readOperations as any).mockResolvedValue([]);

    const fakeCreatedOp: Operation = {
      id: 99,
      commercialName: "NouvelleOp",
      companyId: 1,
      deliveryDate: new Date("2025-01-01"),
      address: "Rue X",
      availableLots: 10,
      reservedLots: 0,
      totalArea: 500,
      estimatedCost: 100000,
      picture: "op_1.jpg"
    };

    (operationRepository.createOperation as any).mockResolvedValue(fakeCreatedOp);

    const result = await createOperation(formData);

    expect(result.success).toBe(true);
    expect(result.operation).toEqual(fakeCreatedOp);
    expect(operationRepository.createOperation).toHaveBeenCalled();
  });

  it("retourne une erreur si le nom dépasse 24 caractères", async () => {
    const formData = makeFormData({
      commercialName: "NomBeaucoupTropLongPourEtreValide12345",
      companyId: 1,
      deliveryDate: "2025-01-01",
      address: "Rue",
      totalLots: 5,
      totalArea: 100,
      estimatedCost: 1000
    });

    const result = await createOperation(formData);

    expect(result.success).toBe(false);
    expect(result.error).toBe(
      "Le nom d'une opération ne doit pas dépasser 24 caractères"
    );
  });

  it("retourne une erreur si la société n'existe pas", async () => {
    const formData = makeFormData({
      commercialName: "ValidName",
      companyId: 999,
      deliveryDate: "2025-01-01",
      address: "Rue",
      totalLots: 5,
      totalArea: 100,
      estimatedCost: 1000
    });

    (companyRepository.readCompanyById as any).mockRejectedValue(
      new Error("Not found")
    );

    const result = await createOperation(formData);

    expect(result.success).toBe(false);
    expect(result.error).toBe("La société rattachée n'existe pas");
  });

  it("retourne une erreur si un nom existe déjà dans +/-10 ans", async () => {
    const formData = makeFormData({
      commercialName: "Operation Alpha",
      companyId: 1,
      deliveryDate: "2030-01-01",
      address: "Rue",
      totalLots: 5,
      totalArea: 100,
      estimatedCost: 1000
    });

    (companyRepository.readCompanyById as any).mockResolvedValue({
      id: 1,
      name: "Company"
    });

    (operationRepository.readOperations as any).mockResolvedValue([
      {
        id: 1,
        commercialName: "Operation Alpha",
        companyId: 1,
        deliveryDate: new Date("2025-01-01"),
        address: "Adresse",
        availableLots: 10,
        reservedLots: 0,
        totalArea: 500,
        estimatedCost: 200000,
        picture: "op_1.jpg"
      }
    ]);

    const result = await createOperation(formData);

    expect(result.success).toBe(false);
    expect(result.error).toBe("Une opération portant le même nom existe déjà");
  });

  it("accepte un nom identique si >10 ans d'écart", async () => {
    const formData = makeFormData({
      commercialName: "Operation Alpha",
      companyId: 1,
      deliveryDate: "2040-01-01",
      address: "Rue",
      totalLots: 5,
      totalArea: 100,
      estimatedCost: 1000
    });

    (companyRepository.readCompanyById as any).mockResolvedValue({
      id: 1,
      name: "Company"
    });

    (operationRepository.readOperations as any).mockResolvedValue([
      {
        id: 1,
        commercialName: "Operation Alpha",
        companyId: 1,
        deliveryDate: new Date("2025-01-01"),
        address: "Adresse",
        availableLots: 10,
        reservedLots: 0,
        totalArea: 500,
        estimatedCost: 200000,
        picture: "op_1.jpg"
      }
    ]);

    (operationRepository.createOperation as any).mockResolvedValue({
      id: 2,
      commercialName: "Operation Alpha",
      companyId: 1,
      deliveryDate: new Date("2040-01-01"),
      address: "Rue",
      availableLots: 5,
      reservedLots: 0,
      totalArea: 100,
      estimatedCost: 1000,
      picture: "op_2.jpg"
    });

    const result = await createOperation(formData);

    expect(result.success).toBe(true);
  });
});
