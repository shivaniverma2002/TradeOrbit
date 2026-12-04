import { registerDecorator, ValidationArguments, ValidationOptions } from 'class-validator';

export function MatchField(property: string, validationOptions?: ValidationOptions) {
  return (object: object, propertyName: string): void => {
    registerDecorator({
      name: 'matchField',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [property],
      validator: {
        validate(value: unknown, args: ValidationArguments): boolean {
          const related = (args.object as Record<string, unknown>)[args.constraints[0] as string];
          return typeof value === 'string' && value === related;
        },
        defaultMessage(args: ValidationArguments): string {
          return `${args.property} must match ${args.constraints[0] as string}`;
        }
      }
    });
  };
}
