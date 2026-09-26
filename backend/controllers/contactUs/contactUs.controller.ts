import { Request, Response } from "express";
import Contact from "../../models/contactus.model";

export const getContactUs = async (req: Request, res: Response) => {
  try {
    const contact = await Contact.findOne();
    if (!contact) {
      res.status(404).json({ message: "Not Found" });
      return;
    }
    res.json(contact);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server Error" });
  }
};

export const createContactUs = async (req: Request, res: Response) => {
  try {

    const existing = await Contact.findOne();

    if (existing) {
      res.status(400).json({ message: "Contact already exists" });
      return;
    }

    const contactUs = new Contact(req.body);
    await contactUs.save();

    res.status(201).json(contactUs);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server Error" });
  }
};

export const updateContactUs = async (req: Request, res: Response) => {
  try {
    const updatedContact = await Contact.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true } 
    );

    if (!updatedContact) {
      res.status(404).json({ message: "Not Found" });
      return;
    }

    res.json(updatedContact);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server Error" });
  }
};

export const deleteContactUs = async (req: Request, res: Response) => {
  try {
    const deleted = await Contact.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404).json({ message: "Not Found" });
      return;
    }
    res.json({ message: "Deleted successfully" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server Error" });
  }
};