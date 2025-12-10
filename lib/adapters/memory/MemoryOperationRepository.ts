import { Operation } from "../../models/operation";
import { IOperationRepository } from "../../repositories/OperationRepository";
import { sharedMemory } from "./SharedMemory";
export class MemoryOperationRepository implements IOperationRepository {
  async readOperations(): Promise<Operation[]> {
    return sharedMemory.operations;
  }

  async deleteOperation(id: number): Promise<void> {
    const operation = sharedMemory.operations.find((operation) => operation.id === id);
    if (!operation) {
      throw new Error("Operation not found");
    }
    sharedMemory.operations = sharedMemory.operations.filter((operation) => operation.id !== id);
    sharedMemory.saveToFile(); 
  }

  async createOperation(operation: Operation): Promise<Operation> {

    const maxId = sharedMemory.operations.length > 0 
      ? Math.max(...sharedMemory.operations.map(op => op.id)) 
      : 0;
    
    const operationWithId = {
      ...operation,
      id: maxId + 1
    };
    
    sharedMemory.operations.push(operationWithId);
    sharedMemory.saveToFile(); 
    return operationWithId;
  }
}