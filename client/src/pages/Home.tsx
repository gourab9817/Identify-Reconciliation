import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { identifyRequestSchema, type IdentifyRequest } from "@shared/schema";
import { useIdentifyContact } from "@/hooks/use-identify";
import { Loader2, Fingerprint, Mail, Phone, Hash, Users, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const { mutate: identifyContact, data, isPending } = useIdentifyContact();

  const form = useForm<IdentifyRequest>({
    resolver: zodResolver(identifyRequestSchema),
    defaultValues: {
      email: "",
      phoneNumber: "",
    },
  });

  const onSubmit = (values: IdentifyRequest) => {
    // Transform empty strings to undefined to match API expectations cleanly
    const payload = {
      email: values.email || undefined,
      phoneNumber: values.phoneNumber || undefined,
    };
    identifyContact(payload);
  };

  const contact = data?.contact;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-fixed relative">
      {/* Decorative background gradients */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none flex justify-center">
        <div className="w-[800px] h-[800px] bg-primary/5 rounded-full blur-[100px] absolute -top-40 opacity-50" />
      </div>

      <div className="w-full max-w-2xl mx-auto space-y-8 relative z-10">
        
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-center space-y-3"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white shadow-sm border border-zinc-200 mb-4">
            <Fingerprint className="w-8 h-8 text-zinc-800" strokeWidth={1.5} />
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-zinc-900">Identity Reconciliation</h1>
          <p className="text-zinc-500 text-lg max-w-md mx-auto">
            Consolidate contact profiles seamlessly. Enter an email, phone number, or both to resolve identities.
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          className="glass-panel rounded-3xl p-6 sm:p-10"
        >
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-zinc-600 font-medium ml-1">Email Address</Label>
                <div className="relative">
                  <Mail className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                  <Input
                    id="email"
                    placeholder="alex@example.com"
                    className="pl-11 h-12 rounded-xl border-zinc-200 bg-white/50 focus:bg-white transition-colors"
                    {...form.register("email")}
                  />
                </div>
                {form.formState.errors.email && (
                  <p className="text-sm text-destructive ml-1">{form.formState.errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phoneNumber" className="text-zinc-600 font-medium ml-1">Phone Number</Label>
                <div className="relative">
                  <Phone className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                  <Input
                    id="phoneNumber"
                    placeholder="1234567890"
                    className="pl-11 h-12 rounded-xl border-zinc-200 bg-white/50 focus:bg-white transition-colors"
                    {...form.register("phoneNumber")}
                  />
                </div>
                {form.formState.errors.phoneNumber && (
                  <p className="text-sm text-destructive ml-1">{form.formState.errors.phoneNumber.message}</p>
                )}
              </div>
            </div>

            {form.formState.errors.root && (
              <p className="text-sm text-destructive text-center">{form.formState.errors.root.message}</p>
            )}

            <Button 
              type="submit" 
              className="w-full h-12 rounded-xl text-base hover-lift group"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  Identify Contact
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </form>
        </motion.div>

        <AnimatePresence>
          {contact && (
            <motion.div
              initial={{ opacity: 0, height: 0, scale: 0.95 }}
              animate={{ opacity: 1, height: "auto", scale: 1 }}
              exit={{ opacity: 0, height: 0, scale: 0.95 }}
              transition={{ duration: 0.5, type: "spring", bounce: 0.4 }}
              className="overflow-hidden"
            >
              <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-[0_20px_40px_rgb(0,0,0,0.06)] border border-zinc-100">
                <div className="flex items-center gap-3 mb-8 pb-6 border-b border-zinc-100">
                  <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center border border-green-100">
                    <Fingerprint className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-zinc-900">Consolidated Profile</h3>
                    <p className="text-sm text-zinc-500 font-mono mt-0.5">ID: {contact.primaryContactId}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  {/* Emails */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-zinc-800 font-medium">
                      <Mail className="w-4 h-4 text-zinc-400" />
                      <span>Linked Emails</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {contact.emails.length > 0 ? (
                        contact.emails.map((email, idx) => (
                          <Badge key={idx} variant={idx === 0 ? "default" : "secondary"} className="px-3 py-1 text-sm font-medium">
                            {email}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-zinc-400 italic text-sm">None</span>
                      )}
                    </div>
                  </div>

                  {/* Phone Numbers */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-zinc-800 font-medium">
                      <Phone className="w-4 h-4 text-zinc-400" />
                      <span>Linked Phones</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {contact.phoneNumbers.length > 0 ? (
                        contact.phoneNumbers.map((phone, idx) => (
                          <Badge key={idx} variant={idx === 0 ? "default" : "secondary"} className="px-3 py-1 text-sm font-medium">
                            {phone}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-zinc-400 italic text-sm">None</span>
                      )}
                    </div>
                  </div>

                  {/* Secondary IDs */}
                  <div className="space-y-4 sm:col-span-2">
                    <div className="flex items-center gap-2 text-zinc-800 font-medium">
                      <Users className="w-4 h-4 text-zinc-400" />
                      <span>Secondary IDs</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {contact.secondaryContactIds.length > 0 ? (
                        contact.secondaryContactIds.map((id, idx) => (
                          <div key={idx} className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg text-sm text-zinc-600 font-mono">
                            <Hash className="w-3.5 h-3.5 opacity-50" />
                            {id}
                          </div>
                        ))
                      ) : (
                        <span className="text-zinc-400 italic text-sm">No secondary profiles linked.</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <footer className="pt-4 border-t border-zinc-200 mt-4 text-center text-xs text-zinc-500 space-y-1">
          <p>© {new Date().getFullYear()} Gourab Choudhury. All rights reserved.</p>
          <p>
            Contact:{" "}
            <a href="mailto:c.gourab180@gmail.com" className="underline underline-offset-2">
              c.gourab180@gmail.com
            </a>{" "}
            ·{" "}
            
            ·{" "}
            <a
              href="https://github.com/gourab9817"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2"
            >
              GitHub
            </a>{" "}
            ·{" "}
            <a
              href="https://gourabchoudhury.dev"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2"
            >
              Portfolio
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
