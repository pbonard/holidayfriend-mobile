import { StyleSheet, TextInput, View } from 'react-native';
import { Controller, FormProvider, useForm, useWatch } from 'react-hook-form';
import Button from '@/components/Button';
import FieldError from '@/components/FieldError';
import FormScreen from '@/components/FormScreen';
import PlacesInput from '@/components/post/PlacesInput';
import RoleInput from '@/components/post/RoleInput';
import { colors } from '@/constants';
import type { CreatePostRequest, PostFormValue } from '@/types/post';

const TITLE_MAX = 300;
const BODY_MAX = 40_000;

interface PostFormProps {
  defaultValues: PostFormValue;
  submitLabel: string;
  isPending: boolean;
  errorMessage?: string;
  onSubmit: (request: CreatePostRequest) => void;
}

// writing a post, and changing one
export default function PostForm({
  defaultValues,
  submitLabel,
  isPending,
  errorMessage,
  onSubmit,
}: PostFormProps) {
  const form = useForm<PostFormValue>({ defaultValues });
  const { control, handleSubmit } = form;
  const role = useWatch({ control, name: 'role' });

  const submit = handleSubmit(({ role, places, title, body }) =>
    onSubmit({
      role,
      // a local's city is the one of their profile
      ...(role === 'traveler' && { places }),
      title: title.trim(),
      body: body.trim(),
    }),
  );

  return (
    <FormProvider {...form}>
      <FormScreen>
        <View style={styles.fields}>
          <RoleInput />
          {role === 'traveler' && <PlacesInput />}
          <Controller
            name="title"
            control={control}
            rules={{ validate: (title) => !!title.trim() || 'Add a title' }}
            render={({
              field: { value, onChange, onBlur, ref },
              fieldState: { error },
            }) => (
              <View>
                <TextInput
                  ref={ref}
                  accessibilityLabel="Title"
                  keyboardAppearance="dark"
                  maxLength={TITLE_MAX}
                  multiline
                  placeholder="Title"
                  placeholderTextColor={colors.PLACEHOLDER}
                  returnKeyType="next"
                  submitBehavior="submit"
                  value={value}
                  // one line however long, pasted ones too
                  onChangeText={(text) =>
                    onChange(text.replace(/\s*[\r\n]+\s*/g, ' '))
                  }
                  onBlur={onBlur}
                  onSubmitEditing={() => form.setFocus('body')}
                  style={[styles.title, error && styles.invalid]}
                />
                <FieldError message={error?.message} />
              </View>
            )}
          />
          <Controller
            name="body"
            control={control}
            rules={{ validate: (body) => !!body.trim() || 'Write something' }}
            render={({
              field: { value, onChange, onBlur, ref },
              fieldState: { error },
            }) => (
              <View>
                <TextInput
                  ref={ref}
                  accessibilityLabel="Body"
                  keyboardAppearance="dark"
                  maxLength={BODY_MAX}
                  multiline
                  placeholder="What are you up for?"
                  placeholderTextColor={colors.PLACEHOLDER}
                  scrollEnabled={false}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  style={[styles.body, error && styles.invalid]}
                />
                <FieldError message={error?.message} />
              </View>
            )}
          />
        </View>
        <Button
          label={submitLabel}
          loading={isPending}
          onPress={() => void submit()}
        />
        <FieldError message={errorMessage} />
      </FormScreen>
    </FormProvider>
  );
}

const styles = StyleSheet.create({
  fields: {
    gap: 20,
    marginBottom: 28,
  },
  title: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: colors.CARD_BORDER,
    fontSize: 20,
    fontWeight: '700',
    color: colors.TEXT,
  },
  body: {
    minHeight: 160,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: colors.CARD_BORDER,
    fontSize: 16,
    lineHeight: 24,
    textAlignVertical: 'top',
    color: colors.TEXT,
  },
  invalid: {
    borderColor: colors.DANGER,
  },
});
