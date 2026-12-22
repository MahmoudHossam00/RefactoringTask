


export class EmailService{
    public sendEmail(to: string, subject: string, body: string): void {
    console.log("EMAIL to=" + to + " subject=" + subject + " body=" + body);
  }
}

export class Printer{

    printInvoice(text:string): string {
    // let out = "INVOICE\n";
    // out += customer.name + "\n";
    // out += customer.address.getAddress();
    // out += "----------------\n";
    // let sub = 0;
    // for (const i of items) {
    //   out += i.name + " x" + i.qty + " = " + i.price * i.qty + "\n";
    //   sub = sub + i.price * i.qty;
    // }
    // out += "Subtotal: " + sub + "\n";
    // let tax = TaxPercentage(customer.address.country) * 100;
    // out += "VAT: " + tax + "%\n";
    // out += "TOTAL: " + total + " EGP\n";
    

    //Print Logic
    return text;
  }
}