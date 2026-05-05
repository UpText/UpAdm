import {
  TextField,
  NumberField,
  DateField,
  BooleanField,
  ReferenceField,
  TextInput,
  NumberInput,
  DateInput,
  BooleanInput,
  ReferenceInput,
  SelectInput,
  required,
  ImageField,
} from "react-admin";
import * as types from "./types";

const getValidators = (validators?: string[]) => {
  if (!validators) return undefined;
  const result = validators
    .map((v) => {
      if (v === "required") return required();
      return undefined;
    })
    .filter((v): v is NonNullable<typeof v> => v !== undefined);
  return result.length > 0 ? result : undefined;
};

export const renderField = (field: types.FieldConfig, string: viewType) => {
  if (field.source == "id") return null;

  switch (field.type) {
    case "string":
      return (
        <TextField
          source={field.source}
          key={field.source}
          label={
            field.props && field.props.label ? field.props.label : undefined
          }
        />
      );
    case "number":
      if (field.props && field.props.decimals)
        return (
          <NumberField
            source={field.source}
            key={field.source}
            label={field.props.label}
            options={{
              style: "decimal",
              minimumFractionDigits: field.props.decimals,
              maximumFractionDigits: field.props.decimals,
            }}
          />
        );
      else return <NumberField source={field.source} key={field.source} />;
    case "date":
      return (
        <DateField source={field.source} key={field.source} showTime={false} />
      );
    case "boolean":
      return <BooleanField source={field.source} key={field.source} />;
    case "reference":
      return (
        <ReferenceField
          key={field.source}
          source={field.source}
          reference={field.reference!}
        >
          <TextField source="Name" />
        </ReferenceField>
      );
    case "image":
      return (
        <ImageField source={field.source} key={field.source} label="Image" />
      );
    default:
      return null;
  }
};

export const renderInput = (field: types.FieldConfig) => {
  const validators = getValidators(field.validators);

  switch (field.type) {
    case "string":
      return (
        <TextInput
          source={field.source}
          key={field.source}
          validate={validators}
        />
      );
    case "number":
      return (
        <NumberInput
          source={field.source}
          key={field.source}
          validate={validators}
        />
      );
    case "date":
      return (
        <DateInput
          source={field.source}
          key={field.source}
          validate={validators}
        />
      );
    case "boolean":
      return <BooleanInput source={field.source} key={field.source} />;
    case "reference":
      return (
        <ReferenceInput
          key={field.source}
          source={field.source}
          reference={field.reference!}
        >
          <SelectInput optionText="Name" />
        </ReferenceInput>
      );
    default:
      return null;
  }
};
