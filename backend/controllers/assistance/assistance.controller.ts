import { Request, Response } from "express";
import Assistance from '../../models/assistance.model';

export const getAssistance = async(req: Request, res:Response) => {
    try{
        const content = await Assistance.find();
        if(!content){
            res.status(400).json({message:"No assistance exists"});
            return;
        }
        res.json(content);
    }
    catch(e){
        console.log(e);
        res.status(500).json({message:"Server error"});
    }
}

export const createAssistance = async(req:Request, res:Response) => {
    try{
        const {category} = req.body;
        const isCategoryexists = await Assistance.findOne({category: category});
        if(isCategoryexists){
            res.status(400).json({message: "This categroy already exists"});
            return;
        }
        const content = new Assistance(req.body);
        await content.save();
        res.status(201).json(content);

    }catch(e){
        console.log(e);
        res.status(500).json({message:"Server Error"});
    }
}

export const updateAssistance = async(req:Request, res:Response) => {
    try{
        const updatedContent = await Assistance.findByIdAndUpdate(req.params.id, req.body ,{ new: true});
        if(!updatedContent){
            res.status(404).json({message: "Not Found"});
            return;
        }
        res.json(updatedContent);
    }catch(e){
        console.log(e);
        res.status(500).json({message:"Server Error"});
    }
}

export const deleteAssistance = async(req:Request, res:Response) => {
    try{
        const deleted = await Assistance.findByIdAndDelete(req.params.id);
        if(!deleted){
            res.status(404).json({message: "Not Found"});
            return;
        }
        res.json({message:"Deleted"});
    }
    catch(e){
        console.log(e);
        res.status(500).json({message: "Server Error"});
    }
}