export class CreateCvDto {
  name: string;
  job: string;
  ownerId: string; // In a real app this would come from the JWT, but we simulate it here
}
