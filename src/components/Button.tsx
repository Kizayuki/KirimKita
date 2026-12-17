import { Button } from 'react-native';
import { colors } from '../theme';

type ButtonProps = {
  text: string;
  onPress: () => void;
  color?: string;
  testID?: string;
};

export const ButtonPrimary = ({ text, onPress, testID }: ButtonProps) => (
  <Button 
    title={text} 
    onPress={onPress}
    color={colors.primary}
    testID={testID}
  />
);

export const ButtonSecondary = ({ text, onPress, testID }: ButtonProps) => (
  <Button 
    title={text} 
    onPress={onPress}
    color={colors.secondary}
    testID={testID}
  />
);