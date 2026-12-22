import { EmailService, Printer } from "./ExternalServices";
import { Customer,Item,TaxPercentage,type} from "./Task";


export class OrderExternalActions 
{

    customer:Customer;
    items:Item[];
    total:number;
    emailsservice:EmailService;
    printer:Printer;
    SuccessfulOrderEmailSubject:string="Order confirmed"
    constructor(_customer:Customer,_items:Item[],_total:number, _emailsservice:EmailService, _printer:Printer)
    {
        this.customer=_customer;
        this.items=_items;
        this.total=_total;
        this.emailsservice=_emailsservice;
        this.printer=_printer;
    }


    /* Sending Email */
    sendEmail()
    {
        //Inject emailservice logic i usually inject it in angular using inject()
        this.emailsservice.sendEmail(
            this.customer.email,
            this.SuccessfulOrderEmailSubject,
            this.OrderEmailBody())
    }
     private OrderEmailBody()
    {
         return "Hi " + this.customer.name + ", your total is " + this.total + " EGP. Shipping to " +
                  this.customer.address.getAddress()
    }



    /* Printing Invoice */
    PrintInvoice()
    {
        this.printer.printInvoice(this.orderInvoiceText());
    }

    private orderInvoiceText()
    {
        let out = "INVOICE\n";
    out += this.customer.name + "\n";
    out += this.customer.address.getAddress();
    out += "----------------\n";
    let sub = 0;
    for (const i of this.items) {
      out += i.name + " x" + i.qty + " = " + i.price * i.qty + "\n";
      sub = sub + i.price * i.qty;
    }
    out += "Subtotal: " + sub + "\n";
    let tax = TaxPercentage(this.customer.getcountry()) * 100;
    out += "VAT: " + tax + "%\n";
    out += "TOTAL: " + this.total + " EGP\n";
    return out;
    }

}





