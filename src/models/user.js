"use strict";
/*------------------------------------------------
|     //? Express - My Blog Api
-------------------------------------------------*/

const { mongoose } = require("../configs/dbConnection");
/* ------------------------------------------------------- */

const passwordEncrypt = require("../helpers/passwordEncrypt");
const { BadRequestError } = require("../errors/customError");

const UserSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      trim: true,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      trim: true,
      required: true,
    },

    email: {
      type: String,
      trim: true,
      required: true,
      unique: true,
      index: true,
    },

    firstName: String,
    lastName: String,

    isActive: {
      type: Boolean,
      default: true,
    },

    isStaff: {
      type: Boolean,
      default: false,
    },

    isAdmin: {
      type: Boolean,
      default: false,
    },
  },
  {
    collection: "users",
    timestamps: true,
    //* Passwort-Hash nie nach außen schicken (Antworten und JWT-Inhalt)
    toJSON: {
      transform: (doc, ret) => {
        delete ret.password;
        return ret;
      },
    },
  }
);

//* Pre-save hook for validation and password encryption

UserSchema.pre("save", function (next) {
  const data = this?._update ?? this;

  //* Email Validation:
  if (
    data.email &&
    !/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(data.email)
  ) {
    return next(new BadRequestError("Email is not valid"));
  }

  //* Password Validation:
  if (
    data.password &&
    !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&.]).{8,}$/.test(data.password)
  ) {
    return next(
      new BadRequestError(
        "Password must be at least 8 characters long and include an uppercase letter, a lowercase letter, a number and a special character (@$!%*?&.)."
      )
    );
  }

  if (data.password) data.password = passwordEncrypt(data.password);

  next();
});

module.exports = mongoose.model("User", UserSchema);
