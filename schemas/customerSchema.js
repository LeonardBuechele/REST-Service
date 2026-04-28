const Ajv = require("ajv");
const addFormats = require("ajv-formats");

const ajv = new Ajv({ strict: true });
addFormats(ajv);

const customerSchema = {
  type: "object",
  properties: {
    first_name: { type: "string" },
    last_name:  { type: "string" },
    email:      { type: "string", format: "email" },
    phone:      { type: "string" }
  },
  required: ["first_name", "last_name", "email", "phone"],
  additionalProperties: false
};

const validateCustomer = ajv.compile(customerSchema);

module.exports = { validateCustomer };
