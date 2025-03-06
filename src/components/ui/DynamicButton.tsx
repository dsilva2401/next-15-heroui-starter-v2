'use client'

import { Button, ButtonProps } from "@heroui/react";
import { CheckIcon, XIcon } from "lucide-react";
import { useState } from "react";

export default function DynamicButton({ ...props }: ButtonProps & {
  requireConfirmation?: boolean;
  onHandlingMessage?: string;
  onPressHandler?: () => Promise<void>;
}) {
  const { children, onPress, onPressHandler, onHandlingMessage, requireConfirmation } = props;
  const [ isHandlingPress, setIsHandlingPress ] = useState(false);
  const [ isAkingConfirmation, setIsAskingConfirmation ] = useState(false); 
  const handler = async (e: any) => {
    if (isHandlingPress) { return }
    if (!!onPress) {
      onPress(e);
      return
    }
    if (!!onPressHandler) {
      if (isHandlingPress) { return }
      setIsHandlingPress(true);
      await onPressHandler();
      setIsHandlingPress(false);
      return
    }
  }
  return (
    <>
      {!isAkingConfirmation && (
        <Button
          isLoading={isHandlingPress}
          onPress={async (e) => {
            if (requireConfirmation) {
              setIsAskingConfirmation(true);
              return
            }
            await handler(e);
          }}
          { ...props }
        >
          {/* Default */}
          {!isHandlingPress && children}

          {/* Is handling */}
          {isHandlingPress && (
            <>
              {onHandlingMessage || children}
            </>
          )}
        </Button>
      )}
      {isAkingConfirmation && (
        <div className="flex flex-row justify-center gap-[0.8rem]">
          <p className="text-sm justify-center flex items-center">{ children }</p>
          <Button
            size="sm"
            isIconOnly
            color="default"
            isLoading={isHandlingPress}
            onPress={async (e) => {
              await handler(e);
              setIsAskingConfirmation(false);
            }}
          >
            <CheckIcon size={20} />
          </Button>
          {!isHandlingPress && (
            <Button 
              className="dark" 
              size="sm"
              isIconOnly 
              color="default" 
              variant="bordered"
              onPress={() => setIsAskingConfirmation(false)}
            >
              <XIcon size={20} />
            </Button>
          )}
        </div>
      )}
    </>
  )
}